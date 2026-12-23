
'use strict';

const { Op } = require('sequelize');

const { Category } = require('../models/index.js');
const AppError = require('../utils/AppError.js');

const createSlug = (value) => {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};

// POST /api/categories
const createCategory = async (req, res) => {
  const {
    name,
    description = null,
    image_url = null,
    is_active = true,
  } = req.body;

  if (typeof name !== 'string' || !name.trim()) {
    throw new AppError('Category name is required', 400, 'INVALID_CATEGORY_NAME');
  }

  const slug = createSlug(name);

  const category = await Category.create({
    name: name.trim(),
    slug,
    description,
    image_url,
    is_active,
  });

  return res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category,
  });
};

// GET /api/categories
const getCategories = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
  );

  const offset = (page - 1) * limit;
  const { search, is_active } = req.query;

  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { slug: { [Op.like]: `%${search}%` } },
    ];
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

  const { count, rows } = await Category.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
  });

  return res.status(200).json({
    success: true,
    message: 'Categories fetched successfully',
    data: rows,
    pagination: {
      totalItems: count,
      currentPage: page,
      pageSize: limit,
      totalPages: Math.ceil(count / limit),
    },
  });
};

// GET /api/categories/:id
const getCategory = async (req, res) => {
  const category = await Category.findByPk(req.params.id, {
    include: [
      {
        association: 'products',
        attributes: ['id', 'name', 'slug', 'price', 'is_active'],
        required: false,
      },
    ],
  });

  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  return res.status(200).json({
    success: true,
    message: 'Category fetched successfully',
    data: category,
  });
};

// PUT /api/categories/:id
const updateCategory = async (req, res) => {
  const category = await Category.findByPk(req.params.id);

  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const { name, description, image_url, is_active } = req.body;

  const updates = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError('Category name cannot be empty', 400, 'INVALID_CATEGORY_NAME');
    }

    updates.name = name.trim();
    updates.slug = createSlug(name);
  }

  if (description !== undefined) updates.description = description;
  if (image_url !== undefined) updates.image_url = image_url;
  if (is_active !== undefined) updates.is_active = is_active;

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid fields provided for update', 400, 'EMPTY_UPDATE');
  }

  await category.update(updates);

  return res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: category,
  });
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  const category = await Category.findByPk(req.params.id);

  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  await category.destroy();

  return res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
  });
};

module.exports = {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
};
