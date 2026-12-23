
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class OrderCoupon extends Model {
    static associate(models) {
      OrderCoupon.belongsTo(models.Order, {
        foreignKey: 'order_id',
        as: 'order',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      OrderCoupon.belongsTo(models.Coupon, {
        foreignKey: 'coupon_id',
        as: 'coupon',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }
  }

  OrderCoupon.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      coupon_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      discount_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'OrderCoupon',
      tableName: 'order_coupons',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        {
          unique: true,
          name: 'order_coupons_order_coupon_unique',
          fields: ['order_id', 'coupon_id'],
        },
        {
          fields: ['coupon_id'],
        },
      ],
    }
  );

  return OrderCoupon;
};
