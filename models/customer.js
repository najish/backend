
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Customer extends Model {
    static associate(models) {
      // Customer has one credential record
      Customer.hasOne(models.CustomerCredential, {
        foreignKey: 'customer_id',
        as: 'credentials',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      // Customer has multiple addresses
      Customer.hasMany(models.CustomerAddress, {
        foreignKey: 'customer_id',
        as: 'addresses',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      // Customer has one cart
      Customer.hasOne(models.Cart, {
        foreignKey: 'customer_id',
        as: 'cart',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      // Customer has multiple orders
      Customer.hasMany(models.Order, {
        foreignKey: 'customer_id',
        as: 'orders',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });

      // Customer can write multiple product reviews
      Customer.hasMany(models.ProductReview, {
        foreignKey: 'customer_id',
        as: 'reviews',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      });
    }
  }

  Customer.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      fullName: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [2, 150],
        },
      },

      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
          isEmail: true,
        },
      },

      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'Customer',
      tableName: 'customers',
      timestamps: true,
      freezeTableName: true,
    }
  );

  return Customer;
};
