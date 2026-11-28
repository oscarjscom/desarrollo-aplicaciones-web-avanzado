const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { autenticar, autorizar } = require('../middlewares/auth');

// Todas las rutas exigen sesión; crear, editar y eliminar son solo del administrador
router.use(autenticar);

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', autorizar('ADMIN'), productController.createProduct);
router.put('/:id', autorizar('ADMIN'), productController.updateProduct);
router.delete('/:id', autorizar('ADMIN'), productController.deleteProduct);

module.exports = router;
