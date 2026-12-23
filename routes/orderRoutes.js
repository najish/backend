
'use strict';

const express = require('express');
const { authenticate } = require('../middleware/authMiddleware.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const orderController = require('../controllers/orderController.js');

const router = express.Router();

router.use(authenticate);

router.post('/', asyncHandler(orderController.createOrder));
router.get('/', asyncHandler(orderController.getOrders));
router.get('/:id', asyncHandler(orderController.getOrder));
router.patch('/:id/cancel', asyncHandler(orderController.cancelOrder));

module.exports = router;
