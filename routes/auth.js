const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// Helper para manejar errores de validación
function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

// Registro de usuario
router.post(
  '/register',
  [
    body('username').notEmpty().withMessage('username es obligatorio'),
    body('password').isLength({ min: 6 }).withMessage('password debe tener al menos 6 caracteres'),
    body('role').optional().isIn(['admin', 'operator']).withMessage('role inválido')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { username, password, role } = req.body;
      const hash = await bcrypt.hash(password, 10);
      const [result] = await pool.query(
        'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
        [username, hash, role || 'admin']
      );
      res.status(201).json({ id: result.insertId });
    } catch (err) {
      next(err);
    }
  }
);

// Login de usuario
router.post(
  '/login',
  [
    body('username').notEmpty().withMessage('username es obligatorio'),
    body('password').notEmpty().withMessage('password es obligatorio')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { username, password } = req.body;
      const [rows] = await pool.query('SELECT * FROM users WHERE username=?', [username]);
      const user = rows[0];
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

      req.session.userId = user.id;
      res.json({ message: 'Login OK' });
    } catch (err) {
      next(err);
    }
  }
);

// Logout de usuario
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logout OK' }));
});

module.exports = router;
