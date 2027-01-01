'use strict';

const express = require('express');
const productImageController = require('../controllers/productImageController.js');
const asyncHandler = require('../middleware/asyncHandler.js');

const router = express.Router();

router.post('/', asyncHandler(productImageController.createProductImage));
router.get('/', asyncHandler(productImageController.getProductImages));
router.get('/:id', asyncHandler(productImageController.getProductImage));
router.put('/:id', asyncHandler(productImageController.updateProductImage));
router.delete('/:id', asyncHandler(productImageController.deleteProductImage));

module.exports = router;
