// Modelos y sus relaciones en un solo lugar.
const sequelize = require('../config/database');
const Product = require('./Product');
const Category = require('./Category');
const User = require('./User');
const Role = require('./Role');

Role.hasMany(User, { foreignKey: 'roleId', as: 'users', onDelete: 'RESTRICT' });
User.belongsTo(Role, { foreignKey: 'roleId', as: 'role', onDelete: 'RESTRICT' });

Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products', onDelete: 'SET NULL' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category', onDelete: 'SET NULL' });

const ROLES = ['ADMIN', 'CUSTOMER'];

// Los dos roles tienen que existir para poder registrar usuarios
async function crearRoles() {
  for (const nombre of ROLES) await Role.findOrCreate({ where: { nombre } });
}

module.exports = { sequelize, Product, Category, User, Role, ROLES, crearRoles };
