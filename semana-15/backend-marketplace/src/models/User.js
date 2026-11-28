const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(80), allowNull: false },
  email: { type: DataTypes.STRING(120), allowNull: false, validate: { isEmail: true } },
  // Solo se guarda el hash de bcrypt, nunca la contraseña
  passwordHash: { type: DataTypes.STRING(72), allowNull: false },
  roleId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'users',
  timestamps: true,
  indexes: [{ name: 'users_email_unico', unique: true, fields: ['email'] }]
});

module.exports = User;
