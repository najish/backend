
'use strict';

const express = require('express');
const { authenticate } = require('../middleware/authMiddleware.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const inventoryController = require('../controllers/inventoryController.js');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(inventoryController.getInventories));
router.get('/:productId', asyncHandler(inventoryController.getInventoryByProduct));

module.exports = router;
