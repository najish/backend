
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      // Order belongs to Customer
      Order.belongsTo(models.Customer, {
        foreignKey: 'customer_id',
        as: 'customer',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Order belongs to a delivery address
      Order.belongsTo(models.CustomerAddress, {
        foreignKey: 'address_id',
        as: 'shippingAddress',
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });

      // Order has multiple items
      Order.hasMany(models.OrderItem, {
        foreignKey: 'order_id',
        as: 'items',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });

      // Order can have multiple payments
      Order.hasMany(models.Payment, {
        foreignKey: 'order_id',
        as: 'payments',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Order can have multiple shipments
      Order.hasMany(models.Shipment, {
        foreignKey: 'order_id',
        as: 'shipments',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Order can have multiple coupon records
      Order.hasMany(models.OrderCoupon, {
        foreignKey: 'order_id',
        as: 'coupons',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }
  }

  Order.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      customer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      address_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      order_number: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },

      order_status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'pending',
      },

      payment_status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'pending',
      },

      payment_method: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      subtotal: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      discount_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      tax_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      shipping_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Order',
      tableName: 'orders',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        { fields: ['customer_id'] },
        { fields: ['address_id'] },
        { fields: ['order_status'] },
        { fields: ['payment_status'] },
        { fields: ['createdAt'] },
        { fields: ['customer_id', 'createdAt'] },
      ],
    }
  );

  return Order;
};
