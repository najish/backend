
'use strict';

const express = require('express');
const router = express.Router();

const { customerController } = require('../controllers/index.js');
const { authenticate } = require('../middleware/authMiddleware.js');
const asyncHandler = require('../middleware/asyncHandler.js');

const customerAddressController = require('../controllers/customerAddressController.js');

// ==========================================
// Public Customer Routes
// ==========================================

router.post('/', asyncHandler(customerController.createCustomer));

// ==========================================
// Authentication Middleware
// ==========================================

router.use(authenticate);

// ==========================================
// Customer Address Routes
// ==========================================

router.post('/addresses', asyncHandler(customerAddressController.createAddress));
router.get('/addresses', asyncHandler(customerAddressController.getAddresses));
router.delete('/:id/address/:id', asyncHandler(customerAddressController.deleteCustomerAddressWithId))

router.get('/addresses/:id', asyncHandler(customerAddressController.getAddress));
router.put('/addresses/:id', asyncHandler(customerAddressController.updateAddress));
router.patch('/addresses/:id/default', asyncHandler(customerAddressController.setDefaultAddress));
router.delete('/addresses/:id', asyncHandler(customerAddressController.deleteAddress));

router.get('/:id/addresses', asyncHandler(customerAddressController.getCustomerAddress));

// ==========================================
// Customer Routes
// ==========================================


router.get('/', asyncHandler(customerController.getCustomers));
router.get('/:id', asyncHandler(customerController.getCustomer));
router.put('/:id', asyncHandler(customerController.updateCustomer));
router.delete('/:id', asyncHandler(customerController.deleteCustomer));

module.exports = router;
