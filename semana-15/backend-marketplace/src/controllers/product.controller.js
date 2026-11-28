const Product = require('../models/Product');
const { leerId, validarProducto } = require('../validators/product.validator');

const responder = (res, status, success, message, data = null, extra = {}) =>
  res.status(status).json({ success, message, data, ...extra });

const datosInvalidos = (res, errores) =>
  responder(res, 400, false, Object.values(errores)[0], null, { errors: errores });

// Busca el producto de la ruta /:id. Si el id no es válido o no existe, responde y devuelve null.
async function buscarProducto(req, res) {
  const id = leerId(req.params.id);
  if (!id) {
    responder(res, 400, false, 'El id debe ser un número entero positivo');
    return null;
  }
  const product = await Product.findByPk(id);
  if (!product) responder(res, 404, false, 'Producto no encontrado');
  return product;
}

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({ order: [['id', 'ASC']] });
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
    if (Object.keys(errores).length > 0) return datosInvalidos(res, errores);

    const product = await Product.create(datos);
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
    if (Object.keys(errores).length > 0) return datosInvalidos(res, errores);
    if (Object.keys(datos).length === 0) {
      return responder(res, 400, false, 'No se enviaron datos para actualizar');
    }

    await product.update(datos);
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
