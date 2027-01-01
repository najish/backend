const router = require('express').Router();

const adminAuthRoutes = require('./admin/adminAuthRoutes');
const categoriesRoutes = require('./admin/categoriesRoutes')
const productsRoutes = require('./admin/productsRoutes')
const { protectAdmin } = require('../middleware/admin/authMiddleware');

// Public authentication routes
router.use('/auth', adminAuthRoutes);

// Protect all subsequent admin routes
router.use(protectAdmin);

// Add your resource routes here
router.use('/products', productsRoutes);
router.use('/categories', categoriesRoutes);
// router.use('/orders', orderRoutes);
// router.use('/customers', customerRoutes);

module.exports = router;