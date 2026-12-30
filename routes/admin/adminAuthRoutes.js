const router = require('express').Router();
const {protectAdmin} = require('../../middleware/admin/authMiddleware')
const {authorize} = require('../../middleware/admin/authorizationMiddleware')
const {categoryController} = require('../../controllers/index')



router.post('/create-category',protectAdmin, authorize('categories.create'), categoryController.createCategory);    




module.exports = router; 