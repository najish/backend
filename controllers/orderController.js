
'use strict';

const crypto = require('crypto');
const { sequelize, Order, OrderItem, Product, Inventory, CustomerAddress } =
    require('../models/index.js');
const AppError = require('../utils/AppError.js');

const generateOrderNumber = () => {
    return `ORD-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

const toCents = (value) => Math.round(Number(value) * 100);
const fromCents = (value) => Number((value / 100).toFixed(2));

// POST /api/orders
const createOrder = async (req, res) => {
    const {
        address_id = null,
        payment_method = null,
        notes = null,
        items
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        throw new AppError('At least one order item is required.', 400, 'EMPTY_ORDER');
    }

    if (address_id !== null && (!Number.isInteger(Number(address_id)) || Number(address_id) <= 0)) {
        throw new AppError('Invalid address_id.', 400, 'INVALID_ADDRESS_ID');
    }

    // Consolidate duplicate product IDs.
    const quantities = new Map();

    for (const item of items) {
        const productId = Number(item.product_id);
        const quantity = Number(item.quantity);

        if (!Number.isInteger(productId) || productId <= 0 ||
            !Number.isInteger(quantity) || quantity <= 0) {
            throw new AppError(
                'Each item requires a valid product_id and positive integer quantity.',
                400,
                'INVALID_ORDER_ITEM'
            );
        }

        quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }

    const transaction = await sequelize.transaction();

    try {
        if (address_id !== null) {
            const address = await CustomerAddress.findOne({
                where: {
                    id: Number(address_id),
                    customer_id: req.user.id
                },
                transaction
            });

            if (!address) {
                throw new AppError('Delivery address not found.', 404, 'ADDRESS_NOT_FOUND');
            }

            if (address.address_type === 'billing') {
                throw new AppError(
                    'A billing-only address cannot be used for delivery.',
                    400,
                    'INVALID_DELIVERY_ADDRESS'
                );
            }
        }

        const orderItems = [];
        let subtotalCents = 0;

        for (const [productId, quantity] of quantities.entries()) {
            const product = await Product.findByPk(productId, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!product || !product.is_active) {
                throw new AppError(
                    `Product ${productId} is unavailable.`,
                    404,
                    'PRODUCT_UNAVAILABLE'
                );
            }

            const inventory = await Inventory.findOne({
                where: { product_id: productId },
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!inventory || inventory.available_quantity < quantity) {
                throw new AppError(
                    `Insufficient stock for product: ${product.name}`,
                    409,
                    'INSUFFICIENT_STOCK'
                );
            }

            const unitPriceCents = toCents(product.price);
            const itemSubtotalCents = unitPriceCents * quantity;

            subtotalCents += itemSubtotalCents;

            await inventory.update({
                available_quantity: inventory.available_quantity - quantity,
                reserved_quantity: inventory.reserved_quantity + quantity
            }, { transaction });

            orderItems.push({
                product_id: product.id,
                product_name: product.name,
                product_sku: product.sku,
                quantity,
                unit_price: fromCents(unitPriceCents),
                discount_amount: 0,
                subtotal: fromCents(itemSubtotalCents)
            });
        }

        // Tax, shipping and discounts are initially zero.
        // These will be calculated by the relevant modules later.
        const discountCents = 0;
        const taxCents = 0;
        const shippingCents = 0;
        const totalCents = subtotalCents - discountCents + taxCents + shippingCents;

        const order = await Order.create({
            customer_id: req.user.id,
            address_id: address_id === null ? null : Number(address_id),
            order_number: generateOrderNumber(),
            order_status: 'pending',
            payment_status: 'pending',
            payment_method,
            subtotal: fromCents(subtotalCents),
            discount_amount: fromCents(discountCents),
            tax_amount: fromCents(taxCents),
            shipping_amount: fromCents(shippingCents),
            total_amount: fromCents(totalCents),
            notes
        }, { transaction });

        await OrderItem.bulkCreate(
            orderItems.map(item => ({
                ...item,
                order_id: order.id
            })),
            { transaction }
        );

        const result = await Order.findByPk(order.id, {
            include: [{ model: OrderItem, as: 'items' }],
            transaction
        });

        await transaction.commit();

        return res.status(201).json({
            success: true,
            message: 'Order created successfully.',
            data: result
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

// GET /api/orders
const getOrders = async (req, res) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const where = { customer_id: req.user.id };

    if (req.query.order_status) {
        where.order_status = req.query.order_status;
    }

    const { count, rows } = await Order.findAndCountAll({
        where,
        include: [{ model: OrderItem, as: 'items' }],
        order: [['createdAt', 'DESC']],
        limit,
        offset,
        distinct: true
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

// GET /api/orders/:id
const getOrder = async (req, res) => {
    const order = await Order.findOne({
        where: {
            id: req.params.id,
            customer_id: req.user.id
        },
        include: [{ model: OrderItem, as: 'items' }]
    });

    if (!order) {
        throw new AppError('Order not found.', 404, 'ORDER_NOT_FOUND');
    }

    return res.status(200).json({
        success: true,
        data: order
    });
};

// PATCH /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const order = await Order.findOne({
            where: {
                id: req.params.id,
                customer_id: req.user.id
            },
            include: [{ model: OrderItem, as: 'items' }],
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!order) {
            throw new AppError('Order not found.', 404, 'ORDER_NOT_FOUND');
        }

        // Paid orders require a refund workflow, which belongs in Payment.
        if (order.payment_status !== 'pending' && order.payment_status !== 'failed') {
            throw new AppError(
                'This order cannot be cancelled through this endpoint. A payment/refund workflow may be required.',
                409,
                'ORDER_PAYMENT_REQUIRES_REVIEW'
            );
        }

        if (['shipped', 'delivered', 'cancelled'].includes(order.order_status)) {
            throw new AppError('This order cannot be cancelled.', 409, 'ORDER_CANNOT_BE_CANCELLED');
        }

        for (const item of order.items) {
            const inventory = await Inventory.findOne({
                where: { product_id: item.product_id },
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!inventory) {
                throw new AppError(
                    `Inventory record missing for product ${item.product_id}.`,
                    409,
                    'INVENTORY_RECORD_MISSING'
                );
            }

            if (inventory.reserved_quantity < item.quantity) {
                throw new AppError(
                    `Reserved inventory is inconsistent for product ${item.product_id}.`,
                    409,
                    'INVENTORY_RESERVATION_MISMATCH'
                );
            }

            await inventory.update({
                available_quantity: inventory.available_quantity + item.quantity,
                reserved_quantity: inventory.reserved_quantity - item.quantity
            }, { transaction });
        }

        await order.update({ order_status: 'cancelled' }, { transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Order cancelled successfully.',
            data: order
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

module.exports = {
    createOrder,
    getOrders,
    getOrder,
    cancelOrder
};
