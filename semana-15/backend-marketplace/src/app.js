const express = require('express');
const cors = require('cors');
const productsRouter = require('./routes/products');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// Rutas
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
