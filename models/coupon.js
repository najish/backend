
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Coupon extends Model {
    static associate(models) {
      Coupon.hasMany(models.OrderCoupon, {
        foreignKey: 'coupon_id',
        as: 'orderCoupons',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }
  }

  Coupon.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      coupon_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },

      description: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      discount_type: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      discount_value: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },

      minimum_order_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      maximum_discount_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },

      usage_limit: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      used_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      starts_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'Coupon',
      tableName: 'coupons',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        {
          fields: ['is_active', 'expires_at'],
        },
      ],
    }
  );

  return Coupon;
};
