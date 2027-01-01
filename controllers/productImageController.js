'use strict';

const { Product, ProductImage } = require('../models/index.js');
const AppError = require('../utils/AppError.js');

const parseId = (value, label) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400, `INVALID_${label.toUpperCase().replaceAll(' ', '_')}`);
  }
  return id;
};

const createProductImage = async (req, res) => {
  const productId = parseId(req.body.productId, 'product ID');
  const { imageUrl, isPrimary = false } = req.body;

  if (typeof imageUrl !== 'string' || !imageUrl.trim()) {
    throw new AppError('imageUrl is required', 400, 'INVALID_IMAGE_URL');
  }
  if (typeof isPrimary !== 'boolean') {
    throw new AppError('isPrimary must be a boolean', 400, 'INVALID_PRIMARY_FLAG');
  }

  const product = await Product.findByPk(productId);
  if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');

  const productImage = await ProductImage.create({
    productId,
    imageUrl: imageUrl.trim(),
    isPrimary,
  });

  return res.status(201).json({ success: true, message: 'Product image created successfully', data: productImage });
};

const getProductImages = async (req, res) => {
  const images = await ProductImage.findAll({ order: [['createdAt', 'DESC']] });
  return res.status(200).json({ success: true, message: 'Product images fetched successfully', data: images });
};

const getProductImage = async (req, res) => {
  const image = await ProductImage.findByPk(parseId(req.params.id, 'product image ID'));
  if (!image) throw new AppError('Product image not found', 404, 'PRODUCT_IMAGE_NOT_FOUND');
  return res.status(200).json({ success: true, message: 'Product image fetched successfully', data: image });
};

const updateProductImage = async (req, res) => {
  const image = await ProductImage.findByPk(parseId(req.params.id, 'product image ID'));
  if (!image) throw new AppError('Product image not found', 404, 'PRODUCT_IMAGE_NOT_FOUND');

  const updates = {};
  if (req.body.productId !== undefined) {
    const productId = parseId(req.body.productId, 'product ID');
    if (!await Product.findByPk(productId)) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }
    updates.productId = productId;
  }
  if (req.body.imageUrl !== undefined) {
    if (typeof req.body.imageUrl !== 'string' || !req.body.imageUrl.trim()) {
      throw new AppError('imageUrl must be a non-empty string', 400, 'INVALID_IMAGE_URL');
    }
    updates.imageUrl = req.body.imageUrl.trim();
  }
  if (req.body.isPrimary !== undefined) {
    if (typeof req.body.isPrimary !== 'boolean') {
      throw new AppError('isPrimary must be a boolean', 400, 'INVALID_PRIMARY_FLAG');
    }
    updates.isPrimary = req.body.isPrimary;
  }
  if (!Object.keys(updates).length) {
    throw new AppError('No valid fields provided for update', 400, 'EMPTY_UPDATE');
  }

  await image.update(updates);
  return res.status(200).json({ success: true, message: 'Product image updated successfully', data: image });
};

const deleteProductImage = async (req, res) => {
  const image = await ProductImage.findByPk(parseId(req.params.id, 'product image ID'));
  if (!image) throw new AppError('Product image not found', 404, 'PRODUCT_IMAGE_NOT_FOUND');
  await image.destroy();
  return res.status(200).json({ success: true, message: 'Product image deleted successfully' });
};

module.exports = { createProductImage, getProductImages, getProductImage, updateProductImage, deleteProductImage };
