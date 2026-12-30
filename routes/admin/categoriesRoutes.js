const router = require('express').Router();
const {getCategories, getCategory, createCategory, updateCategory, deleteCategory} = require('../../controllers/admin/categoriesController')
const {protectAdmin} = require('../../middleware/admin/authMiddleware')
const {Category} = require('../../models/index.js')
router.get('/', getCategories);

router.post('/', createCategory);

router.get('/:id', getCategory);

router.delete('/:id', deleteCategory);

router.put('/:id',updateCategory);

module.exports = router;