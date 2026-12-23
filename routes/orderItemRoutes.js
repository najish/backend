
'use strict';

const express = require('express');
const { authenticate } = require('../middleware/authMiddleware.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const orderItemController = require('../controllers/orderItemController.js');

const router = express.Router();

router.use(authenticate);

router.get('/order/:orderId', asyncHandler(orderItemController.getOrderItems));
router.get('/:id', asyncHandler(orderItemController.getOrderItem));

module.exports = router;
