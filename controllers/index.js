
'use strict';

const authController = require('./authController.js');
const customerController = require('./customerController.js');
const categoryController = require('./categoryController.js');
const productController = require('./productController.js');
const orderController = require('./orderController.js');
const orderItemController = require('./orderItemController.js');
const cartController = require('./cartController.js');
const cartItemController = require('./cartItemController.js');
const inventoryController = require('./inventoryController.js');
const customerAddressController = require('./customerAddressController.js');


module.exports = {
    authController,
    customerController,
    categoryController,
    productController,
    orderController,
    orderItemController,
    cartController,
    cartItemController,
    inventoryController,
    customerAddressController
};
