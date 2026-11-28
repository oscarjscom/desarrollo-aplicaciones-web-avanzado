const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const { User, Role } = require('../models');

const rechazar = (res, status, message) => res.status(status).json({ success: false, message, data: null });

// Exige un token válido y carga el usuario con su rol actual (por si cambió o se eliminó)
async function autenticar(req, res, next) {
  const [tipo, token] = (req.get('authorization') || '').split(' ');
  if (tipo !== 'Bearer' || !token) return rechazar(res, 401, 'Inicia sesión para continuar');

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return rechazar(res, 401, 'La sesión no es válida o ya venció');
  }

  const user = await User.findByPk(payload.sub, { include: { model: Role, as: 'role' } });
  if (!user) return rechazar(res, 401, 'La sesión no es válida o ya venció');

  req.user = { id: user.id, nombre: user.nombre, email: user.email, rol: user.role.nombre };
  next();
}

// Deja pasar solo a los roles indicados
const autorizar = (...roles) => (req, res, next) =>
  roles.includes(req.user?.rol) ? next() : rechazar(res, 403, 'No tienes permiso para esta acción');

module.exports = { autenticar, autorizar };
