const express = require('express');
const cors = require('cors');
const { CORS_ORIGINS } = require('./config/env');
const productsRouter = require('./routes/products');
const categoriesRouter = require('./routes/categories');
const authRouter = require('./routes/auth');

const app = express();
app.disable('x-powered-by');

// Middlewares
// CORS: solo el frontend autorizado (variable CORS_ORIGIN) puede llamar a la API desde el navegador
app.use(cors({ origin: CORS_ORIGINS }));
app.use(express.json({ limit: '10kb' }));

// Rutas
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/products', productsRouter);

// Ruta raíz
app.get('/', (req, res) => {
  res.json({ message: 'API E-commerce funcionando' });
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Cuerpo mal escrito o demasiado grande, y errores no controlados
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  let message = 'Error interno del servidor';
  if (error.type === 'entity.parse.failed') message = 'El cuerpo de la petición no es un JSON válido';
  else if (status === 413) message = 'El cuerpo de la petición es demasiado grande';
  res.status(status).json({ success: false, message, data: null });
});

module.exports = app;
