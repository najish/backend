
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Shipment extends Model {
    static associate(models) {
      Shipment.belongsTo(models.Order, {
        foreignKey: 'order_id',
        as: 'order',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }
  }

  Shipment.init(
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

      courier_name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      tracking_number: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true,
      },

      shipment_status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'pending',
      },

      shipped_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      estimated_delivery_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      delivered_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Shipment',
      tableName: 'shipments',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        {
          fields: ['order_id'],
        },
        {
          fields: ['shipment_status'],
        },
      ],
    }
  );

  return Shipment;
};
