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

// Crea un nuevo vehículo
router.post(
  '/',
  ensureAuth,
  [
    body('plate').notEmpty().withMessage('plate es obligatorio'),
    body('type').notEmpty().withMessage('type es obligatorio'),
    body('year').optional().isInt().withMessage('year debe ser numérico'),
    body('status').optional().isIn(['active', 'inactive', 'maintenance']).withMessage('status inválido')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { plate, type, brand, model, year, status } = req.body;
      console.log('POST /api/vehicles body=', req.body);
      const [result] = await pool.query(
        'INSERT INTO vehicles (plate, type, brand, model, year, status) VALUES (?, ?, ?, ?, ?, ?)',
        [plate, type, brand, model, year, status]
      );
      console.log('Inserted vehicle id=', result.insertId);
      res.status(201).json({ id: result.insertId });
    } catch (err) {
      // Duplicate plate or DB errors
      console.error('Error inserting vehicle:', err);
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Plate already exists' });
      }
      next(err);
    }
  }
);

// Lista todos los vehículos
router.get('/', ensureAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vehicles');
    console.log('GET /api/vehicles returning', rows.length, 'rows');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Public listing (no auth) - useful for debugging / UI fallback
router.get('/public', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vehicles');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Actualiza un vehículo existente
router.put(
  '/:id',
  ensureAuth,
  [
    param('id').isInt().withMessage('id debe ser numérico'),
    body('plate').optional().notEmpty().withMessage('plate no puede estar vacío'),
    body('type').optional().notEmpty().withMessage('type no puede estar vacío'),
    body('year').optional().isInt().withMessage('year debe ser numérico'),
    body('status').optional().isIn(['active', 'inactive', 'maintenance']).withMessage('status inválido')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { plate, type, brand, model, year, status } = req.body;
      await pool.query(
        'UPDATE vehicles SET plate = COALESCE(?, plate), type = COALESCE(?, type), brand = COALESCE(?, brand), model = COALESCE(?, model), year = COALESCE(?, year), status = COALESCE(?, status) WHERE id = ?',
        [plate, type, brand, model, year, status, id]
      );
      res.json({ message: 'Updated' });
    } catch (err) {
      next(err);
    }
  }
);

// Elimina un vehículo
router.delete(
  '/:id',
  ensureAuth,
  [param('id').isInt().withMessage('id debe ser numérico')],
  handleValidation,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM vehicles WHERE id=?', [id]);
      res.json({ message: 'Deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
