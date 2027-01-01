'use strict';

const router = require('express').Router();

const {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    updateProductStatus
} = require('../../controllers/admin/productsController');

const {
    authorize
} = require('../../middleware/admin/authorizationMiddleware');


// Get all products
router.get('/', authorize('admin', 'super_admin'), getAllProducts);

// Get product by ID
router.get('/:id', authorize('admin', 'super_admin'), getProductById);

// Create product
router.post('/', authorize('admin', 'super_admin'), createProduct);

// Update product
router.patch('/:id', authorize('admin', 'super_admin'), updateProduct);

// Activate / Deactivate product
router.patch('/:id/status', authorize('admin', 'super_admin'), updateProductStatus);

// Delete product
router.delete('/:id', authorize('super_admin'), deleteProduct);

module.exports = router;