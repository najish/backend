
'use strict';

const express = require('express');
const { authenticate } = require('../middleware/authMiddleware.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const controller = require('../controllers/customerAddressController.js');

const router = express.Router();

router.use(authenticate);

router.post('/', asyncHandler(controller.createAddress));
router.get('/', asyncHandler(controller.getAddresses));
router.get('/:id', asyncHandler(controller.getAddress));
router.put('/:id', asyncHandler(controller.updateAddress));
router.patch('/:id/default', asyncHandler(controller.setDefaultAddress));
router.delete('/:id', asyncHandler(controller.deleteAddress));

module.exports = router;
