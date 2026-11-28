const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { UniqueConstraintError } = require('sequelize');
const { JWT_SECRET, JWT_EXPIRES } = require('../config/env');
const { User, Role } = require('../models');
const { validarRegistro, validarLogin } = require('../validators/auth.validator');

// Hash de relleno: así un correo que no existe tarda lo mismo que una contraseña equivocada
const HASH_FALSO = bcrypt.hashSync('contraseña-inexistente', 10);

const responder = (res, status, success, message, data = null, extra = {}) =>
  res.status(status).json({ success, message, data, ...extra });

const datosInvalidos = (res, errores) =>
  responder(res, 400, false, Object.values(errores)[0], null, { errors: errores });

const crearSesion = (user, rol) => ({
  token: jwt.sign({ sub: String(user.id), rol }, JWT_SECRET, { algorithm: 'HS256', expiresIn: JWT_EXPIRES }),
  user: { id: user.id, nombre: user.nombre, email: user.email, rol }
});

exports.register = async (req, res) => {
  const { datos, errores } = validarRegistro(req.body);
  if (Object.keys(errores).length > 0) return datosInvalidos(res, errores);

  try {
    const rol = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
    const user = await User.create({
      nombre: datos.nombre,
      email: datos.email,
      passwordHash: await bcrypt.hash(datos.password, 10),
      roleId: rol.id
    });
    responder(res, 201, true, 'Cuenta creada correctamente', crearSesion(user, rol.nombre));
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      const message = 'Ya existe una cuenta con ese correo';
      return responder(res, 409, false, message, null, { errors: { email: message } });
    }
    console.error('Error al registrar:', error);
    responder(res, 500, false, 'Error al crear la cuenta');
  }
};

exports.login = async (req, res) => {
  const { datos, errores } = validarLogin(req.body);
  if (Object.keys(errores).length > 0) return datosInvalidos(res, errores);

  try {
    const user = await User.findOne({ where: { email: datos.email }, include: { model: Role, as: 'role' } });
    const coincide = await bcrypt.compare(datos.password, user ? user.passwordHash : HASH_FALSO);
    if (!user || !coincide) return responder(res, 401, false, 'Correo o contraseña incorrectos');

    responder(res, 200, true, 'Sesión iniciada', crearSesion(user, user.role.nombre));
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    responder(res, 500, false, 'Error al iniciar sesión');
  }
};

// Datos del usuario del token (lo usa el middleware del frontend)
exports.me = (req, res) => responder(res, 200, true, 'Sesión activa', req.user);
