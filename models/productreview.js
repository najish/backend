
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ProductReview extends Model {
    static associate(models) {
      ProductReview.belongsTo(models.Customer, {
        foreignKey: 'customer_id',
        as: 'customer',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      ProductReview.belongsTo(models.Product, {
        foreignKey: 'product_id',
        as: 'product',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });
    }
  }

  ProductReview.init(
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

      product_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      rating: {
        type: DataTypes.TINYINT,
        allowNull: false,
        validate: {
          min: 1,
          max: 5,
        },
      },

      review_text: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      is_verified_purchase: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_approved: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: 'ProductReview',
      tableName: 'product_reviews',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        {
          unique: true,
          name: 'product_reviews_customer_product_unique',
          fields: ['customer_id', 'product_id'],
        },
        {
          fields: ['product_id', 'is_approved'],
        },
        {
          fields: ['customer_id'],
        },
      ],
    }
  );

  return ProductReview;
};
