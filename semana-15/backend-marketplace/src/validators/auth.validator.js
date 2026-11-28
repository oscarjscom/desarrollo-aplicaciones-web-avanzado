// Validación del lado del servidor para registro e inicio de sesión.
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');
const cuerpoValido = (cuerpo) => (cuerpo && typeof cuerpo === 'object' ? cuerpo : {});

function validarRegistro(cuerpo) {
  const body = cuerpoValido(cuerpo);
  const nombre = texto(body.nombre);
  const email = texto(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const errores = {};

  if (nombre.length < 2 || nombre.length > 80) errores.nombre = 'El nombre debe tener entre 2 y 80 caracteres';
  if (!CORREO.test(email) || email.length > 120) errores.email = 'Escribe un correo válido';
  // bcrypt solo usa los primeros 72 bytes
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    errores.password = 'La contraseña debe tener entre 8 y 72 caracteres';
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errores.password = 'La contraseña debe incluir letras y números';
  }

  // El rol no se lee del cuerpo: el registro público siempre crea clientes
  return { datos: { nombre, email, password }, errores };
}

function validarLogin(cuerpo) {
  const body = cuerpoValido(cuerpo);
  const email = texto(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const errores = {};

  if (!CORREO.test(email) || email.length > 120) errores.email = 'Escribe un correo válido';
  if (!password || Buffer.byteLength(password) > 72) errores.password = 'Escribe tu contraseña';

  return { datos: { email, password }, errores };
}

module.exports = { validarRegistro, validarLogin };
