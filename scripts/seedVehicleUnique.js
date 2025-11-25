const pool = require('../db');

(async () => {
  try {
    const plate = `SEED-${Date.now() % 1000000}`; // short unique plate
    const type = 'truck';
    const brand = 'SeedBrand';
    const model = 'S-Model';
    const year = new Date().getFullYear();
    const status = 'active';

    const [result] = await pool.query(
      'INSERT INTO vehicles (plate, type, brand, model, year, status) VALUES (?, ?, ?, ?, ?, ?)',
      [plate, type, brand, model, year, status]
    );
    console.log('Seed inserted id=', result.insertId, 'plate=', plate);
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      console.error('Seed duplicate plate, try again');
    } else {
      console.error('Seed error:', err);
    }
    process.exit(1);
  } finally {
    process.exit(0);
  }
})();
