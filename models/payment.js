
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    static associate(models) {
      Payment.belongsTo(models.Order, {
        foreignKey: 'order_id',
        as: 'order',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }
  }

  Payment.init(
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

      payment_method: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      transaction_id: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true,
      },

      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },

      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'INR',
      },

      payment_status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'pending',
      },

      gateway_response: {
        type: DataTypes.JSON,
        allowNull: true,
      },

      paid_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Payment',
      tableName: 'payments',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        {
          fields: ['order_id'],
        },
        {
          fields: ['payment_status', 'createdAt'],
        },
      ],
    }
  );

  return Payment;
};
