const { Product, Category } = require('../models');
const { leerId, validarProducto } = require('../validators/product.validator');

const responder = (res, status, success, message, data = null, extra = {}) =>
  res.status(status).json({ success, message, data, ...extra });

const datosInvalidos = (res, errores) =>
  responder(res, 400, false, Object.values(errores)[0], null, { errors: errores });

// Cada producto se devuelve con el nombre de su categoría
const CON_CATEGORIA = { model: Category, as: 'category', attributes: ['id', 'nombre'] };

// La categoría enviada tiene que existir
async function revisarCategoria(datos, errores) {
  if (datos.categoryId && !(await Category.findByPk(datos.categoryId))) {
    errores.categoryId = 'La categoría no existe';
  }
}

// Busca el producto de la ruta /:id. Si el id no es válido o no existe, responde y devuelve null.
async function buscarProducto(req, res) {
  const id = leerId(req.params.id);
  if (!id) {
    responder(res, 400, false, 'El id debe ser un número entero positivo');
    return null;
  }
  const product = await Product.findByPk(id, { include: CON_CATEGORIA });
  if (!product) responder(res, 404, false, 'Producto no encontrado');
  return product;
}

exports.getAllProducts = async (req, res) => {
  try {
    // Filtro opcional: /api/products?category=2
    const where = {};
    if (req.query.category !== undefined && req.query.category !== '') {
      const categoryId = leerId(req.query.category);
      if (!categoryId) return responder(res, 400, false, 'La categoría no es válida');
      where.categoryId = categoryId;
    }
    const products = await Product.findAll({ where, include: CON_CATEGORIA, order: [['id', 'ASC']] });
    responder(res, 200, true, 'Productos obtenidos correctamente', products);
  } catch (error) {
    console.error('Error al obtener productos:', error);
    responder(res, 500, false, 'Error al obtener productos');
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await buscarProducto(req, res);
    if (!product) return;
    responder(res, 200, true, 'Producto obtenido correctamente', product);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    responder(res, 500, false, 'Error al obtener producto');
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { datos, errores } = validarProducto(req.body);
    await revisarCategoria(datos, errores);
    if (Object.keys(errores).length > 0) return datosInvalidos(res, errores);

    const creado = await Product.create(datos);
    const product = await Product.findByPk(creado.id, { include: CON_CATEGORIA });
    responder(res, 201, true, 'Producto creado correctamente', product);
  } catch (error) {
    console.error('Error al crear producto:', error);
    responder(res, 500, false, 'Error al crear producto');
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await buscarProducto(req, res);
    if (!product) return;

    const { datos, errores } = validarProducto(req.body, { parcial: true });
    await revisarCategoria(datos, errores);
    if (Object.keys(errores).length > 0) return datosInvalidos(res, errores);
    if (Object.keys(datos).length === 0) {
      return responder(res, 400, false, 'No se enviaron datos para actualizar');
    }

    await product.update(datos);
    await product.reload({ include: CON_CATEGORIA });
    responder(res, 200, true, 'Producto actualizado correctamente', product);
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    responder(res, 500, false, 'Error al actualizar producto');
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await buscarProducto(req, res);
    if (!product) return;

    await product.destroy();
    responder(res, 200, true, 'Producto eliminado correctamente');
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    responder(res, 500, false, 'Error al eliminar producto');
  }
};
