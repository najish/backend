
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class CartItem extends Model {
    static associate(models) {
      CartItem.belongsTo(models.Cart, {
        foreignKey: 'cart_id',
        as: 'cart',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });

      CartItem.belongsTo(models.Product, {
        foreignKey: 'product_id',
        as: 'product',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }
  }

  CartItem.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      cart_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
          min: 1,
        },
      },

      unit_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
    },
    {
      sequelize,
      modelName: 'CartItem',
      tableName: 'cart_items',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        {
          unique: true,
          name: 'cart_items_cart_product_unique',
          fields: ['cart_id', 'product_id'],
        },
        {
          fields: ['product_id'],
        },
      ],
    }
  );

  return CartItem;
};
