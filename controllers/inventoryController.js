
'use strict';

const { Inventory, Product } = require('../models/index.js');
const AppError = require('../utils/AppError.js');

// GET /api/inventory
const getInventories = async (req, res) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const { count, rows } = await Inventory.findAndCountAll({
        include: [{
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'sku', 'price', 'is_active']
        }],
        order: [['updatedAt', 'DESC']],
        limit,
        offset
    });

    return res.status(200).json({
        success: true,
        data: rows,
        pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit)
        }
    });
};

// GET /api/inventory/:productId
const getInventoryByProduct = async (req, res) => {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
        throw new AppError('Invalid product ID.', 400, 'INVALID_PRODUCT_ID');
    }

    const inventory = await Inventory.findOne({
        where: { product_id: productId },
        include: [{
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'sku', 'is_active']
        }]
    });

    if (!inventory) {
        throw new AppError('Inventory record not found.', 404, 'INVENTORY_NOT_FOUND');
    }

    return res.status(200).json({
        success: true,
        data: {
            product_id: inventory.product_id,
            product: inventory.product,
            available_quantity: inventory.available_quantity,
            reserved_quantity: inventory.reserved_quantity,
            total_stock:
                inventory.available_quantity + inventory.reserved_quantity,
            reorder_level: inventory.reorder_level,
            is_low_stock:
                inventory.available_quantity <= inventory.reorder_level
        }
    });
};

module.exports = {
    getInventories,
    getInventoryByProduct
};
