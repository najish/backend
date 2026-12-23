
'use strict';

const express = require('express');
const { authenticate } = require('../middleware/authMiddleware.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const cartItemController = require('../controllers/cartItemController.js');

const router = express.Router();

router.use(authenticate);

router.patch('/:id', asyncHandler(cartItemController.updateCartItem));
router.delete('/:id', asyncHandler(cartItemController.removeCartItem));
router.delete('/', asyncHandler(cartItemController.clearCart));

module.exports = router;
