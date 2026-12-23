
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Cart extends Model {
    static associate(models) {
      Cart.belongsTo(models.Customer, {
        foreignKey: 'customer_id',
        as: 'customer',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });

      Cart.hasMany(models.CartItem, {
        foreignKey: 'cart_id',
        as: 'items',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });
    }
  }

  Cart.init(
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
        unique: true,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'Cart',
      tableName: 'carts',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        {
          fields: ['is_active'],
        },
      ],
    }
  );

  return Cart;
};
