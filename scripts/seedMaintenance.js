const pool = require('../db');

(async () => {
  let conn;
  try {
    // Find latest vehicle id
    const [vehicles] = await pool.query('SELECT id, plate FROM vehicles ORDER BY id DESC LIMIT 1');
    if (!vehicles || vehicles.length === 0) {
      console.error('No vehicles found. Insert a vehicle first.');
      process.exit(1);
    }

    const vehicle = vehicles[0];
    const description = 'Seed maintenance - checkup';
    const maintenance_date = new Date().toISOString().slice(0, 10);
    const cost = 123.45;
    const performed_by = 'SeedOperator';

    // Use transaction and lock the vehicle row so we also update status atomically
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [vrows] = await conn.query('SELECT id, status FROM vehicles WHERE id = ? FOR UPDATE', [vehicle.id]);
    if (!vrows || vrows.length === 0) {
      await conn.rollback();
      console.error('Vehicle disappeared while trying to seed maintenance.');
      process.exit(1);
    }

    const [result] = await conn.query(
      'INSERT INTO maintenance_records (vehicle_id, description, maintenance_date, cost, performed_by) VALUES (?, ?, ?, ?, ?)',
      [vehicle.id, description, maintenance_date, cost, performed_by]
    );

    await conn.query('UPDATE vehicles SET status = ? WHERE id = ?', ['maintenance', vehicle.id]);

    await conn.commit();

    // Read back the vehicle status to confirm
    const [finalRows] = await pool.query('SELECT id, plate, status FROM vehicles WHERE id = ?', [vehicle.id]);
    const final = finalRows[0] || {};

    console.log('Inserted maintenance id=', result.insertId, 'for vehicle id=', vehicle.id, 'plate=', vehicle.plate);
    console.log('Vehicle final status=', final.status);
  } catch (err) {
    if (conn) {
      try { await conn.rollback(); } catch (e) {}
      try { conn.release(); } catch (e) {}
    }
    console.error('Seed maintenance error:', err);
    process.exit(1);
  } finally {
    if (conn) try { conn.release(); } catch (e) {}
    process.exit(0);
  }
})();
