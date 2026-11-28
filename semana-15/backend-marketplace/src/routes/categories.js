const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { autenticar } = require('../middlewares/auth');

router.get('/', autenticar, categoryController.getAllCategories);

module.exports = router;
