'use strict';

const express = require('express');

const router = express.Router();

// Import route modules
const authRoutes = require('./authRoutes');
const customerRoutes = require('./customerRoutes');
const customerAddressRoutes = require('./customerAddressRoutes');
const productRoutes = require('./productRoutes');
const productImageRoutes = require('./productImageRoutes');
const categoryRoutes = require('./categoryRoutes');
const orderRoutes = require('./orderRoutes');
const orderItemRoutes = require('./orderItemRoutes');
const cartRoutes = require('./cartRoutes');
const cartItemRoutes = require('./cartItemRoutes');
const inventoryRoutes = require('./inventoryRoutes');
const couponRoutes = require('./couponRoutes');
const adminRoutes = require('./adminRoutes');

// Register API routes
router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/product-images', productImageRoutes);
router.use('/orders', orderRoutes);
router.use('/order-items', orderItemRoutes);
router.use('/cart', cartRoutes);
router.use('/cart/items', cartItemRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/coupons', couponRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
