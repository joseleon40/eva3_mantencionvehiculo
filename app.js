// App principal de Express para EV3 Backend
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const pool = require('./db');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const vehiclesRoutes = require('./routes/vehicles');
const maintenanceRoutes = require('./routes/maintenance');

const app = express();
app.use(express.json());

// Servir frontend estático básico
app.use(express.static('public'));

// Configuración de store de sesiones en MySQL
const sessionStore = new MySQLStore({}, pool.promise ? pool.promise() : pool);

app.use(
  session({
    key: 'ev3_session',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false
  })
);

// Rutas principales de la API
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehiclesRoutes);
app.use('/api/maintenance', maintenanceRoutes);

// Middleware de manejo de errores
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

// Inicio de servidor
app.listen(process.env.PORT || 3000, () =>
  console.log('Server running...')
);
