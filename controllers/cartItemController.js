
'use strict';

const { Cart, CartItem, Product, Inventory, sequelize } =
    require('../models/index.js');

const AppError = require('../utils/AppError.js');

// PATCH /api/cart/items/:id
const updateCartItem = async (req, res) => {
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new AppError(
            'Quantity must be a positive integer.',
            400,
            'INVALID_QUANTITY'
        );
    }

    const transaction = await sequelize.transaction();

    try {
        const cart = await Cart.findOne({
            where: {
                customer_id: req.user.id,
                is_active: true
            },
            transaction
        });

        if (!cart) {
            throw new AppError('Cart not found.', 404, 'CART_NOT_FOUND');
        }

        const item = await CartItem.findOne({
            where: {
                id: req.params.id,
                cart_id: cart.id
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!item) {
            throw new AppError(
                'Cart item not found.',
                404,
                'CART_ITEM_NOT_FOUND'
            );
        }

        const product = await Product.findByPk(item.product_id, {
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
            where: { product_id: item.product_id },
            transaction
        });

        if (!inventory || quantity > inventory.available_quantity) {
            throw new AppError(
                'Requested quantity is not available.',
                409,
                'INSUFFICIENT_STOCK'
            );
        }

        await item.update(
            {
                quantity,
                unit_price: product.price
            },
            { transaction }
        );

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Cart item updated successfully.',
            data: item
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

// DELETE /api/cart/items/:id
const removeCartItem = async (req, res) => {
    const cart = await Cart.findOne({
        where: {
            customer_id: req.user.id,
            is_active: true
        }
    });

    if (!cart) {
        throw new AppError('Cart not found.', 404, 'CART_NOT_FOUND');
    }

    const item = await CartItem.findOne({
        where: {
            id: req.params.id,
            cart_id: cart.id
        }
    });

    if (!item) {
        throw new AppError(
            'Cart item not found.',
            404,
            'CART_ITEM_NOT_FOUND'
        );
    }

    await item.destroy();

    return res.status(200).json({
        success: true,
        message: 'Cart item removed successfully.'
    });
};

// DELETE /api/cart/items
const clearCart = async (req, res) => {
    const cart = await Cart.findOne({
        where: {
            customer_id: req.user.id,
            is_active: true
        }
    });

    if (!cart) {
        throw new AppError('Cart not found.', 404, 'CART_NOT_FOUND');
    }

    await CartItem.destroy({
        where: { cart_id: cart.id }
    });

    return res.status(200).json({
        success: true,
        message: 'Cart cleared successfully.'
    });
};

module.exports = {
    updateCartItem,
    removeCartItem,
    clearCart
};
