const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Role = sequelize.define('Role', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(20), allowNull: false }
}, {
  tableName: 'roles',
  timestamps: false,
  // Índice con nombre fijo: con unique en el campo, sync({ alter: true }) crea uno nuevo en cada arranque
  indexes: [{ name: 'roles_nombre_unico', unique: true, fields: ['nombre'] }]
});

module.exports = Role;
