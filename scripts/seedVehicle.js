const pool = require('../db');

(async () => {
  try {
    const [result] = await pool.query(
      'INSERT INTO vehicles (plate, type, brand, model, year, status) VALUES (?, ?, ?, ?, ?, ?)',
      ['TEST-123', 'truck', 'TestBrand', 'T1', 2025, 'active']
    );
    console.log('Seed inserted id=', result.insertId);
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    process.exit(0);
  }
})();
