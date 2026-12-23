
'use strict';

const express = require('express');
const { authenticate } = require('../middleware/authMiddleware.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const cartController = require('../controllers/cartController.js');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(cartController.getCart));
router.post('/items', asyncHandler(cartController.addCartItem));

module.exports = router;
