
'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/connectDB.js');

// Import existing model factories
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
const productImageFactory = require('./productimage.js');
const orderCouponFactory = require('./ordercoupon.js');

// Import RBAC model factories
// const roleFactory = require('./role.js');
// const permissionFactory = require('./permission.js');
// const customerRoleFactory = require('./customerRole.js');
// const rolePermissionFactory = require('./rolePermission.js');


const roleFactory = require('./role.js');
const permissionFactory = require('./permission.js');
const customerRoleFactory = require('./customerRole.js');
const rolePermissionFactory = require('./rolePermission.js');

// Initialize all models
const models = {

    // Existing models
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
    ProductImage: productImageFactory(sequelize, DataTypes),
    OrderCoupon: orderCouponFactory(sequelize, DataTypes),

    // RBAC models
    Role: roleFactory(sequelize, DataTypes),
    Permission: permissionFactory(sequelize, DataTypes),
    CustomerRole: customerRoleFactory(sequelize, DataTypes),
    RolePermission: rolePermissionFactory(sequelize, DataTypes)

};

// Initialize all associations after model registration
Object.values(models).forEach((model) => {

    if (typeof model.associate === 'function') {
        model.associate(models);
    }

});

// Customer <-> Role
models.Customer.belongsToMany(models.Role, {
    through: models.CustomerRole,
    foreignKey: 'customer_id',
    otherKey: 'role_id',
    as: 'roles'
});

models.Role.belongsToMany(models.Customer, {
    through: models.CustomerRole,
    foreignKey: 'role_id',
    otherKey: 'customer_id',
    as: 'customers'
});

// Role <-> Permission
models.Role.belongsToMany(models.Permission, {
    through: models.RolePermission,
    foreignKey: 'role_id',
    otherKey: 'permission_id',
    as: 'permissions'
});

models.Permission.belongsToMany(models.Role, {
    through: models.RolePermission,
    foreignKey: 'permission_id',
    otherKey: 'role_id',
    as: 'roles'
});

module.exports = {
    sequelize,
    ...models,
    models
};
