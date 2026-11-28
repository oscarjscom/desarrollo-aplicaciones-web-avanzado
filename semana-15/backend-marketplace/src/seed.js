// npm run seed: crea las categorías, los productos de ejemplo con imagen y los dos usuarios
// de prueba. Los correos y contraseñas se leen del .env (no se guardan en el repositorio).
// Se puede ejecutar varias veces sin duplicar nada.
require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const { sequelize, Product, Category, User, Role, crearRoles } = require('./models');
const { validarRegistro } = require('./validators/auth.validator');
const PRODUCTOS = require('./seed-data');

async function crearUsuario(rolNombre, nombre) {
  const email = process.env[`${rolNombre}_EMAIL`];
  const password = process.env[`${rolNombre}_PASSWORD`];
  const { datos, errores } = validarRegistro({ nombre, email, password });
  if (Object.keys(errores).length > 0) {
    throw new Error(`Revisa ${rolNombre}_EMAIL y ${rolNombre}_PASSWORD en el .env: ${Object.values(errores).join('. ')}`);
  }
  const rol = await Role.findOne({ where: { nombre: rolNombre } });
  const valores = { nombre: datos.nombre, passwordHash: await bcrypt.hash(datos.password, 10), roleId: rol.id };
  const [user, creado] = await User.findOrCreate({ where: { email: datos.email }, defaults: valores });
  if (!creado) await user.update(valores);
  console.log(`Usuario ${rolNombre}: ${creado ? 'creado' : 'actualizado'}`);
}

async function main() {
  await sequelize.sync({ alter: true });
  await crearRoles();

  for (const { categoria, ...datos } of PRODUCTOS) {
    const [category] = await Category.findOrCreate({ where: { nombre: categoria } });
    const valores = { ...datos, categoryId: category.id };
    const [product, creado] = await Product.findOrCreate({ where: { nombre: datos.nombre }, defaults: valores });
    // A los productos que ya existían solo se les completa la categoría y la imagen
    if (!creado) await product.update({ categoryId: product.categoryId ?? category.id, imageUrl: product.imageUrl ?? datos.imageUrl });
  }
  console.log(`Productos: ${await Product.count()} · Categorías: ${await Category.count()}`);

  await crearUsuario('ADMIN', 'Administrador');
  await crearUsuario('CUSTOMER', 'Cliente de prueba');
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
