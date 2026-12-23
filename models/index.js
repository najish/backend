
'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/connectDB.js');

// Import all model factories
const customerFactory = require('./customer.js');
const customerCredentialFactory = require('./customercredential.js');
const customerAddressFactory = require('./customeraddress.js');
const categoryFactory = require('./category.js');
const productFactory = require('./product.js');
const cartFactory = require('./cart.js');
const cartItemFactory = require('./cartitem.js');
const orderFactory = require('./order.js');
const orderItemFactory = require('./orderitem.js');
const inventoryFactory = require('./inventory.js');
const paymentFactory = require('./payment.js');
const shipmentFactory = require('./shipment.js');
const couponFactory = require('./coupon.js');
const productReviewFactory = require('./productreview.js');
const orderCouponFactory = require('./ordercoupon.js');

// Initialize all models
const models = {
  Customer: customerFactory(sequelize, DataTypes),
  CustomerCredential: customerCredentialFactory(sequelize, DataTypes),
  CustomerAddress: customerAddressFactory(sequelize, DataTypes),
  Category: categoryFactory(sequelize, DataTypes),
  Product: productFactory(sequelize, DataTypes),
  Cart: cartFactory(sequelize, DataTypes),
  CartItem: cartItemFactory(sequelize, DataTypes),
  Order: orderFactory(sequelize, DataTypes),
  OrderItem: orderItemFactory(sequelize, DataTypes),
  Inventory: inventoryFactory(sequelize, DataTypes),
  Payment: paymentFactory(sequelize, DataTypes),
  Shipment: shipmentFactory(sequelize, DataTypes),
  Coupon: couponFactory(sequelize, DataTypes),
  ProductReview: productReviewFactory(sequelize, DataTypes),
  OrderCoupon: orderCouponFactory(sequelize, DataTypes),
};

// Initialize all associations after model registration
Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

module.exports = {
  sequelize,
  ...models,
  models,
};
