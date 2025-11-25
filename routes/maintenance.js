const express = require('express');
const { body, param, validationResult } = require('express-validator');
const pool = require('../db');
const ensureAuth = require('../middlewares/authMiddleware');
const router = express.Router();

// Helper para manejar errores de validación
function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

// Crea un nuevo registro de mantención (valida que exista el vehículo y marca estado)
router.post(
  '/',
  ensureAuth,
  [
    body('vehicle_id').isInt().withMessage('vehicle_id debe ser numérico'),
    body('maintenance_date').isDate().withMessage('maintenance_date debe ser una fecha válida'),
    body('cost').optional().isFloat().withMessage('cost debe ser numérico'),
    body('description').optional().isString(),
    body('performed_by').optional().isString()
  ],
  handleValidation,
  async (req, res, next) => {
    let conn;
    try {
      const { vehicle_id, description, maintenance_date, cost, performed_by } = req.body;

      // Obtener conexión para transacción
      conn = await pool.getConnection();
      await conn.beginTransaction();

      // Verificar existencia del vehículo
      const [vrows] = await conn.query('SELECT id FROM vehicles WHERE id=? FOR UPDATE', [vehicle_id]);
      if (!vrows || vrows.length === 0) {
        await conn.rollback();
        conn.release();
        return res.status(400).json({ error: 'Vehicle not found' });
      }

      // Insertar mantención
      const [result] = await conn.query(
        'INSERT INTO maintenance_records (vehicle_id, description, maintenance_date, cost, performed_by) VALUES (?, ?, ?, ?, ?)',
        [vehicle_id, description, maintenance_date, cost, performed_by]
      );

      // Actualizar estado del vehículo a 'maintenance'
      await conn.query('UPDATE vehicles SET status = ? WHERE id = ?', ['maintenance', vehicle_id]);

      await conn.commit();
      conn.release();
      res.status(201).json({ id: result.insertId, message: 'Maintenance record added' });
    } catch (err) {
      if (conn) {
        try { await conn.rollback(); } catch (e) {}
        try { conn.release(); } catch (e) {}
      }
      next(err);
    }
  }
);

// Lista todos los registros de mantención
// Lista las mantenciones con info del vehículo
router.get('/', ensureAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.*, v.plate as vehicle_plate, v.status as vehicle_status
       FROM maintenance_records m
       LEFT JOIN vehicles v ON m.vehicle_id = v.id
       ORDER BY m.maintenance_date DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Actualiza un registro de mantención existente
router.put(
  '/:id',
  ensureAuth,
  [
    param('id').isInt().withMessage('id debe ser numérico'),
    body('vehicle_id').optional().isInt().withMessage('vehicle_id debe ser numérico'),
    body('maintenance_date').optional().isDate().withMessage('maintenance_date debe ser una fecha válida'),
    body('cost').optional().isFloat().withMessage('cost debe ser numérico'),
    body('description').optional().isString(),
    body('performed_by').optional().isString()
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { vehicle_id, description, maintenance_date, cost, performed_by } = req.body;
      await pool.query(
        'UPDATE maintenance_records SET vehicle_id = COALESCE(?, vehicle_id), description = COALESCE(?, description), maintenance_date = COALESCE(?, maintenance_date), cost = COALESCE(?, cost), performed_by = COALESCE(?, performed_by) WHERE id = ? ',
        [vehicle_id, description, maintenance_date, cost, performed_by, id]
      );
      res.json({ message: 'Maintenance record updated' });
    } catch (err) {
      next(err);
    }
  }
);

// Elimina un registro de mantención
router.delete(
  '/:id',
  ensureAuth,
  [param('id').isInt().withMessage('id debe ser numérico')],
  handleValidation,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM maintenance_records WHERE id = ?', [id]);
      res.json({ message: 'Maintenance record deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
