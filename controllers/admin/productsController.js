
'use strict';

const { Op } = require('sequelize');
const { Product, Category } = require('../../models');

const asyncHandler = require('../../middleware/asyncHandler');


// CREATE PRODUCT
const createProduct = asyncHandler(async (req, res) => {

    const {
        category_id,
        name,
        sku,
        description,
        price,
        compare_at_price,
        stock_quantity,
        is_active
    } = req.body;

    // Validate required fields
    if (!category_id || !name?.trim() || !sku?.trim() || price === undefined || price === null) {
        return res.status(400).json({
            success: false,
            message: 'Category, name, SKU and price are required'
        });
    }

    if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
        });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({
            success: false,
            message: 'Price must be a valid non-negative number'
        });
    }

    if (
        compare_at_price !== undefined &&
        compare_at_price !== null &&
        (!Number.isFinite(Number(compare_at_price)) || Number(compare_at_price) < 0)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Compare at price must be a valid non-negative number'
        });
    }

    if (
        stock_quantity !== undefined &&
        (!Number.isInteger(Number(stock_quantity)) || Number(stock_quantity) < 0)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Stock quantity must be a non-negative integer'
        });
    }

    // Check category
    const category = await Category.findByPk(category_id);

    if (!category) {
        return res.status(404).json({
            success: false,
            message: 'Category not found'
        });
    }

    // Generate slug
    const slug = name.trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    // Check duplicate name, slug or SKU
    const existingProduct = await Product.findOne({
        where: {
            [Op.or]: [
                { slug },
                { sku: sku.trim() }
            ]
        }
    });

    if (existingProduct) {
        return res.status(409).json({
            success: false,
            message: 'Product slug or SKU already exists'
        });
    }

    // Create product
    const product = await Product.create({
        category_id: Number(category_id),
        name: name.trim(),
        slug,
        sku: sku.trim(),
        description,
        price,
        compare_at_price,
        stock_quantity: stock_quantity ?? 0,
        is_active: is_active ?? true
    });

    return res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: product
    });

});


// GET ALL PRODUCTS
const getAllProducts = asyncHandler(async (req, res) => {

    const {
        page = 1,
        limit = 10,
        search,
        category_id,
        is_active
    } = req.query;

    const pageNumber = Math.max(1, Number(page));
    const limitNumber = Math.min(100, Math.max(1, Number(limit)));

    const where = {};

    if (search) {
        where[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { sku: { [Op.like]: `%${search}%` } }
        ];
    }

    if (category_id) {
        where.category_id = category_id;
    }

    if (is_active !== undefined) {
        if (!['true', 'false'].includes(is_active)) {
            return res.status(400).json({
                success: false,
                message: 'is_active must be true or false'
            });
        }

        where.is_active = is_active === 'true';
    }

    const { count, rows } = await Product.findAndCountAll({
        where,
        include: [{
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'slug']
        }],
        limit: limitNumber,
        offset: (pageNumber - 1) * limitNumber,
        order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({
        success: true,
        message: 'Products fetched successfully',
        data: rows,
        pagination: {
            totalItems: count,
            currentPage: pageNumber,
            totalPages: Math.ceil(count / limitNumber),
            pageSize: limitNumber
        }
    });

});


// GET PRODUCT BY ID
const getProductById = asyncHandler(async (req, res) => {

    const { id } = req.params;

    const product = await Product.findByPk(id, {
        include: [{
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'slug']
        }]
    });

    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Product not found'
        });
    }

    return res.status(200).json({
        success: true,
        message: 'Product fetched successfully',
        data: product
    });

});


// UPDATE PRODUCT
const updateProduct = asyncHandler(async (req, res) => {

    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Product not found'
        });
    }

    const {
        category_id,
        name,
        sku,
        description,
        price,
        compare_at_price,
        stock_quantity,
        is_active
    } = req.body;

    if (category_id !== undefined) {
        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID'
            });
        }

        const category = await Category.findByPk(category_id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }
    }

    if (name !== undefined && (!name.trim() || name.trim().length < 2)) {
        return res.status(400).json({
            success: false,
            message: 'Product name must contain at least 2 characters'
        });
    }

    if (sku !== undefined && !sku.trim()) {
        return res.status(400).json({
            success: false,
            message: 'SKU cannot be empty'
        });
    }

    if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product price'
        });
    }

    if (
        compare_at_price !== undefined &&
        compare_at_price !== null &&
        (!Number.isFinite(Number(compare_at_price)) || Number(compare_at_price) < 0)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid compare at price'
        });
    }

    if (
        stock_quantity !== undefined &&
        (!Number.isInteger(Number(stock_quantity)) || Number(stock_quantity) < 0)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid stock quantity'
        });
    }

    if (is_active !== undefined && typeof is_active !== 'boolean') {
        return res.status(400).json({
            success: false,
            message: 'is_active must be a boolean'
        });
    }

    const updatedName = name !== undefined ? name.trim() : product.name;

    const updatedSlug = name !== undefined
        ? updatedName.toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        : product.slug;

    const updatedSku = sku !== undefined ? sku.trim() : product.sku;

    // Check duplicate slug or SKU, excluding current product
    const existingProduct = await Product.findOne({
        where: {
            id: { [Op.ne]: id },
            [Op.or]: [
                { slug: updatedSlug },
                { sku: updatedSku }
            ]
        }
    });

    if (existingProduct) {
        return res.status(409).json({
            success: false,
            message: 'Product slug or SKU already exists'
        });
    }

    await product.update({
        category_id: category_id ?? product.category_id,
        name: updatedName,
        slug: updatedSlug,
        sku: updatedSku,
        description: description ?? product.description,
        price: price ?? product.price,
        compare_at_price: compare_at_price !== undefined
            ? compare_at_price
            : product.compare_at_price,
        stock_quantity: stock_quantity ?? product.stock_quantity,
        is_active: is_active ?? product.is_active
    });

    return res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: product
    });

});


// DELETE PRODUCT
const deleteProduct = asyncHandler(async (req, res) => {

    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Product not found'
        });
    }

    await product.destroy();

    return res.status(200).json({
        success: true,
        message: 'Product deleted successfully'
    });

});


// ACTIVATE / DEACTIVATE PRODUCT
const updateProductStatus = asyncHandler(async (req, res) => {

    const { id } = req.params;
    const { is_active } = req.body;

    if (typeof is_active !== 'boolean') {
        return res.status(400).json({
            success: false,
            message: 'is_active must be true or false'
        });
    }

    const product = await Product.findByPk(id);

    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Product not found'
        });
    }

    await product.update({ is_active });

    return res.status(200).json({
        success: true,
        message: `Product ${is_active ? 'activated' : 'deactivated'} successfully`,
        data: product
    });

});


module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    updateProductStatus
};
