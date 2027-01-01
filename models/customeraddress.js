'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class CustomerAddress extends Model {
    static associate(models) {
      CustomerAddress.belongsTo(models.Customer, {
        foreignKey: 'customer_id',
        as: 'customer',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });

      CustomerAddress.hasMany(models.Order, {
        foreignKey: 'address_id',
        as: 'orders',
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }
  }

  CustomerAddress.init(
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

      address_type: {
        type: DataTypes.ENUM(
          'billing',
          'shipping',
          'both',
          'work',
          'home'
        ),
        allowNull: false,
        defaultValue: 'shipping',
        validate: {
          isIn: [['billing', 'shipping', 'both', 'work', 'home']],
        },
      },

      full_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      phone: {
        type: DataTypes.STRING(20),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      address_line1: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      address_line2: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      landmark: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      city: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      state: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      postal_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      country: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'India',
      },

      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: 'CustomerAddress',
      tableName: 'customer_addresses',
      timestamps: true,
      indexes: [
        {
          fields: ['customer_id'],
        },
        {
          fields: ['customer_id', 'is_default'],
        },
      ],
    }
  );

  return CustomerAddress;
};