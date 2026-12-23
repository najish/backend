
'use strict';

const express = require('express');

const productController = require('../controllers/productController.js');
const asyncHandler = require('../middleware/asyncHandler.js');

const router = express.Router();

router.post(
  '/',
  asyncHandler(productController.createProduct)
);

router.get(
  '/',
  asyncHandler(productController.getProducts)
);

router.get(
  '/slug/:slug',
  asyncHandler(productController.getProductBySlug)
);

router.get(
  '/:id',
  asyncHandler(productController.getProduct)
);

router.put(
  '/:id',
  asyncHandler(productController.updateProduct)
);

router.delete(
  '/:id',
  asyncHandler(productController.deleteProduct)
);

module.exports = router;
