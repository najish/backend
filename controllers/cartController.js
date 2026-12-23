
'use strict';

const { sequelize, Cart, CartItem, Product, Inventory } =
    require('../models/index.js');

const AppError = require('../utils/AppError.js');

const getOrCreateCart = async (customerId, transaction = null) => {
    const [cart] = await Cart.findOrCreate({
        where: { customer_id: customerId },
        defaults: {
            customer_id: customerId,
            is_active: true
        },
        transaction
    });

    if (!cart.is_active) {
        await cart.update({ is_active: true }, { transaction });
    }

    return cart;
};

// GET /api/cart
const getCart = async (req, res) => {
    const cart = await getOrCreateCart(req.user.id);

    const result = await Cart.findByPk(cart.id, {
        include: [
            {
                model: CartItem,
                as: 'items',
                include: [
                    {
                        model: Product,
                        as: 'product',
                        attributes: [
                            'id',
                            'name',
                            'slug',
                            'sku',
                            'price',
                            'is_active'
                        ]
                    }
                ]
            }
        ],
        order: [[{ model: CartItem, as: 'items' }, 'createdAt', 'ASC']]
    });

    const items = result.items.map(item => ({
        id: item.id,
        product_id: item.product_id,
        product: item.product,
        quantity: item.quantity,
        unit_price: Number(item.unit_price),
        line_total: Number(
            (Number(item.unit_price) * item.quantity).toFixed(2)
        )
    }));

    const total = items.reduce(
        (sum, item) => sum + Math.round(item.line_total * 100),
        0
    );

    return res.status(200).json({
        success: true,
        data: {
            id: result.id,
            customer_id: result.customer_id,
            is_active: result.is_active,
            items,
            item_count: items.reduce((sum, item) => sum + item.quantity, 0),
            subtotal: Number((total / 100).toFixed(2))
        }
    });
};

// POST /api/cart/items
const addCartItem = async (req, res) => {
    const productId = Number(req.body.product_id);
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
        throw new AppError('Invalid product_id.', 400, 'INVALID_PRODUCT_ID');
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new AppError(
            'Quantity must be a positive integer.',
            400,
            'INVALID_QUANTITY'
        );
    }

    const transaction = await sequelize.transaction();

    try {
        const cart = await getOrCreateCart(req.user.id, transaction);

        const product = await Product.findByPk(productId, {
            transaction
        });

        if (!product || !product.is_active) {
            throw new AppError(
                'Product is unavailable.',
                404,
                'PRODUCT_UNAVAILABLE'
            );
        }

        const inventory = await Inventory.findOne({
            where: { product_id: productId },
            transaction
        });

        if (!inventory) {
            throw new AppError(
                'Inventory record not found for this product.',
                409,
                'INVENTORY_NOT_FOUND'
            );
        }

        const existingItem = await CartItem.findOne({
            where: {
                cart_id: cart.id,
                product_id: productId
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const newQuantity = (existingItem ? existingItem.quantity : 0) + quantity;

        if (newQuantity > inventory.available_quantity) {
            throw new AppError(
                `Only ${inventory.available_quantity} units are currently available.`,
                409,
                'INSUFFICIENT_STOCK'
            );
        }

        if (existingItem) {
            await existingItem.update(
                {
                    quantity: newQuantity,
                    unit_price: product.price
                },
                { transaction }
            );
        } else {
            await CartItem.create(
                {
                    cart_id: cart.id,
                    product_id: product.id,
                    quantity,
                    unit_price: product.price
                },
                { transaction }
            );
        }

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Product added to cart successfully.'
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

module.exports = {
    getCart,
    addCartItem
};
