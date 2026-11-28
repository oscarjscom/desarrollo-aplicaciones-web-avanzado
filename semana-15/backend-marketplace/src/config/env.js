// Variables obligatorias: si falta alguna, el servidor no arranca.
require('dotenv').config({ quiet: true });

const faltantes = ['DB_HOST', 'DB_NAME', 'DB_USER', 'JWT_SECRET'].filter((v) => !process.env[v]);
if (faltantes.length > 0) throw new Error(`Faltan variables de entorno: ${faltantes.join(', ')}`);
if (process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres');

// Dominios del frontend autorizados por CORS, separados por comas (sin la barra final)
const CORS_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origen) => origen.trim().replace(/\/+$/, ''))
  .filter(Boolean);

module.exports = {
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES: '2h',
  CORS_ORIGINS
};
