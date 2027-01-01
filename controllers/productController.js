
'use strict';

const { Op } = require('sequelize');

const { Product, Category, ProductImage } = require('../models/index.js');
const AppError = require('../utils/AppError.js');

const createSlug = (value) => {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};

const allowedSortFields = [
  'name',
  'price',
  'createdAt',
  'updatedAt',
];

// POST /api/products
const createProduct = async (req, res) => {
  const {
    category_id,
    name,
    slug,
    sku,
    description = null,
    price,
    compare_at_price = null,
    stock_quantity = 0,
    is_active = true,
  } = req.body;

  if (
    !category_id ||
    typeof name !== 'string' ||
    !name.trim() ||
    typeof sku !== 'string' ||
    !sku.trim() ||
    price === undefined
  ) {
    throw new AppError(
      'category_id, name, sku and price are required',
      400,
      'INVALID_PRODUCT_INPUT'
    );
  }

  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new AppError('Invalid product price', 400, 'INVALID_PRICE');
  }

  const numericCategoryId = Number(category_id);

  if (!Number.isInteger(numericCategoryId) || numericCategoryId <= 0) {
    throw new AppError('Invalid category ID', 400, 'INVALID_CATEGORY_ID');
  }

  const category = await Category.findByPk(numericCategoryId);

  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const product = await Product.create({
    category_id: numericCategoryId,
    name: name.trim(),
    slug: slug ? createSlug(slug) : createSlug(name),
    sku: sku.trim(),
    description,
    price: numericPrice,
    compare_at_price,
    stock_quantity,
    is_active,
  });

  return res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product,
  });
};

// GET /api/products
const getProducts = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
  );

  const offset = (page - 1) * limit;

  const {
    search,
    category_id,
    min_price,
    max_price,
    is_active,
    sortBy = 'createdAt',
    order = 'DESC',
  } = req.query;

  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { sku: { [Op.like]: `%${search}%` } },
      { slug: { [Op.like]: `%${search}%` } },
    ];
  }

  if (category_id !== undefined) {
    const parsedCategoryId = Number(category_id);

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      throw new AppError('Invalid category ID', 400, 'INVALID_CATEGORY_ID');
    }

    where.category_id = parsedCategoryId;
  }

  if (min_price !== undefined || max_price !== undefined) {
    const priceFilter = {};

    if (min_price !== undefined) {
      const value = Number(min_price);

      if (!Number.isFinite(value) || value < 0) {
        throw new AppError('Invalid minimum price', 400, 'INVALID_MIN_PRICE');
      }

      priceFilter[Op.gte] = value;
    }

    if (max_price !== undefined) {
      const value = Number(max_price);

      if (!Number.isFinite(value) || value < 0) {
        throw new AppError('Invalid maximum price', 400, 'INVALID_MAX_PRICE');
      }

      priceFilter[Op.lte] = value;
    }

    if (
      priceFilter[Op.gte] !== undefined &&
      priceFilter[Op.lte] !== undefined &&
      priceFilter[Op.gte] > priceFilter[Op.lte]
    ) {
      throw new AppError(
        'min_price cannot be greater than max_price',
        400,
        'INVALID_PRICE_RANGE'
      );
    }

    where.price = priceFilter;
  }

  if (is_active !== undefined) {
    if (!['true', 'false'].includes(is_active)) {
      throw new AppError(
        'is_active must be true or false',
        400,
        'INVALID_ACTIVE_FILTER'
      );
    }

    where.is_active = is_active === 'true';
  }

  if (!allowedSortFields.includes(sortBy)) {
    throw new AppError('Invalid sort field', 400, 'INVALID_SORT_FIELD');
  }

  const sortOrder = order.toUpperCase();

  if (!['ASC', 'DESC'].includes(sortOrder)) {
    throw new AppError('Invalid sort order', 400, 'INVALID_SORT_ORDER');
  }

  const { count, rows } = await Product.findAndCountAll({
    where,
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: ProductImage,
        as: 'images',
        attributes: ['id', 'productId', 'imageUrl', 'isPrimary'],
        where: { isPrimary: true },
        required: false,
      },
    ],
    limit,
    offset,
    order: [[sortBy, sortOrder]],
    distinct: true,
  });

  return res.status(200).json({
    success: true,
    message: 'Products fetched successfully',
    data: rows,
    pagination: {
      totalItems: count,
      currentPage: page,
      pageSize: limit,
      totalPages: Math.ceil(count / limit),
    },
  });
};

// GET /api/products/slug/:slug
const getProductBySlug = async (req, res) => {
  const product = await Product.findOne({
    where: { slug: req.params.slug },
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: ProductImage,
        as: 'images',
        attributes: ['id', 'imageUrl', 'isPrimary'],
        where: { isPrimary: true },
        required: false,
      },
    ],
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  return res.status(200).json({
    success: true,
    message: 'Product fetched successfully',
    data: product,
  });
};

// GET /api/products/:id
const getProduct = async (req, res) => {
  const product = await Product.findByPk(req.params.id, {
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: ProductImage,
        as: 'images',
        attributes: ['id', 'imageUrl', 'isPrimary'],
        where: { isPrimary: true },
        required: false,
      },
    ],
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  return res.status(200).json({
    success: true,
    message: 'Product fetched successfully',
    data: product,
  });
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
  const product = await Product.findByPk(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  const {
    category_id,
    name,
    slug,
    sku,
    description,
    price,
    compare_at_price,
    stock_quantity,
    is_active,
  } = req.body;

  const updates = {};

  if (category_id !== undefined) {
    const parsedCategoryId = Number(category_id);

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      throw new AppError('Invalid category ID', 400, 'INVALID_CATEGORY_ID');
    }

    const category = await Category.findByPk(parsedCategoryId);

    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    updates.category_id = parsedCategoryId;
  }

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError('Invalid product name', 400, 'INVALID_PRODUCT_NAME');
    }

    updates.name = name.trim();

    if (slug === undefined) {
      updates.slug = createSlug(name);
    }
  }

  if (slug !== undefined) {
    if (typeof slug !== 'string' || !slug.trim()) {
      throw new AppError('Invalid product slug', 400, 'INVALID_PRODUCT_SLUG');
    }

    updates.slug = createSlug(slug);
  }

  if (sku !== undefined) {
    if (typeof sku !== 'string' || !sku.trim()) {
      throw new AppError('Invalid product SKU', 400, 'INVALID_PRODUCT_SKU');
    }

    updates.sku = sku.trim();
  }

  if (description !== undefined) updates.description = description;

  if (price !== undefined) {
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      throw new AppError('Invalid product price', 400, 'INVALID_PRICE');
    }

    updates.price = numericPrice;
  }

  if (compare_at_price !== undefined) updates.compare_at_price = compare_at_price;
  if (stock_quantity !== undefined) updates.stock_quantity = stock_quantity;
  if (is_active !== undefined) updates.is_active = is_active;

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid fields provided for update', 400, 'EMPTY_UPDATE');
  }

  await product.update(updates);

  return res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product,
  });
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  const product = await Product.findByPk(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  await product.destroy();

  return res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
};

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  getProductBySlug,
  updateProduct,
  deleteProduct,
};
