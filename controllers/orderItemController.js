
'use strict';

const { Order, OrderItem } = require('../models/index.js');
const AppError = require('../utils/AppError.js');

// GET /api/order-items/order/:orderId
const getOrderItems = async (req, res) => {
    const order = await Order.findOne({
        where: {
            id: req.params.orderId,
            customer_id: req.user.id
        }
    });

    if (!order) {
        throw new AppError('Order not found.', 404, 'ORDER_NOT_FOUND');
    }

    const items = await OrderItem.findAll({
        where: { order_id: order.id },
        order: [['id', 'ASC']]
    });

    return res.status(200).json({
        success: true,
        data: items
    });
};

// GET /api/order-items/:id
const getOrderItem = async (req, res) => {
    const item = await OrderItem.findByPk(req.params.id);

    if (!item) {
        throw new AppError('Order item not found.', 404, 'ORDER_ITEM_NOT_FOUND');
    }

    const order = await Order.findOne({
        where: {
            id: item.order_id,
            customer_id: req.user.id
        }
    });

    if (!order) {
        throw new AppError('Order item not found.', 404, 'ORDER_ITEM_NOT_FOUND');
    }

    return res.status(200).json({
        success: true,
        data: item
    });
};

module.exports = {
    getOrderItems,
    getOrderItem
};
