
'use strict';

const express = require('express');

const categoryController = require('../controllers/categoryController.js');
const asyncHandler = require('../middleware/asyncHandler.js');

const router = express.Router();

router.post(
  '/',
  asyncHandler(categoryController.createCategory)
);

router.get(
  '/',
  asyncHandler(categoryController.getCategories)
);

router.get(
  '/:id',
  asyncHandler(categoryController.getCategory)
);

router.put(
  '/:id',
  asyncHandler(categoryController.updateCategory)
);

router.delete(
  '/:id',
  asyncHandler(categoryController.deleteCategory)
);

module.exports = router;
