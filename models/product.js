
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      // Product belongs to Category
      Product.belongsTo(models.Category, {
        foreignKey: 'category_id',
        as: 'category',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Product has many OrderItems
      Product.hasMany(models.OrderItem, {
        foreignKey: 'product_id',
        as: 'orderItems',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Product has many CartItems
      Product.hasMany(models.CartItem, {
        foreignKey: 'product_id',
        as: 'cartItems',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Product has one Inventory record
      Product.hasOne(models.Inventory, {
        foreignKey: 'product_id',
        as: 'inventory',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Product has many Reviews
      Product.hasMany(models.ProductReview, {
        foreignKey: 'product_id',
        as: 'reviews',
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      });

      // Product has many images
      Product.hasMany(models.ProductImage, {
        foreignKey: 'productId',
        as: 'images',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });
    }
  }

  Product.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [2, 200],
        },
      },

      slug: {
        type: DataTypes.STRING(220),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },

      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },

      compare_at_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
        validate: {
          min: 0,
        },
      },

      stock_quantity: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'Product',
      tableName: 'products',
      timestamps: true,
      freezeTableName: true,
      indexes: [
        { fields: ['category_id'] },
        { fields: ['name'] },
        { fields: ['is_active'] },
        { fields: ['price'] },
      ],
    }
  );

  return Product;
};
