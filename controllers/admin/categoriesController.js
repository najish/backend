
const { Category } = require('../../models/index.js');
const asyncHandler = require('../../middleware/asyncHandler.js');

// Create Category
const createCategory = asyncHandler(async (req, res) => {
    const { name, description, slug, image_url } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Category name is required'
        });
    }

    const existingCategory = await Category.findOne({
        where: { name: name.trim() }
    });

    if (existingCategory) {
        return res.status(409).json({
            success: false,
            message: 'Category already exists'
        });
    }

    const category = await Category.create({
        name: name.trim(),
        slug,
        description,
        image_url
    });

    return res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: category
    });
});


// Delete Category
const deleteCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const category = await Category.findByPk(id);

    if (!category) {
        return res.status(404).json({
            success: false,
            message: 'Category not found'
        });
    }

    await category.destroy();

    return res.status(200).json({
        success: true,
        message: 'Category deleted successfully'
    });
});


// Update Category
const updateCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    const category = await Category.findByPk(id);

    if (!category) {
        return res.status(404).json({
            success: false,
            message: 'Category not found'
        });
    }

    if (name !== undefined && !name.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Category name cannot be empty'
        });
    }

    if (name !== undefined) {
        const existingCategory = await Category.findOne({
            where: { name: name.trim() }
        });

        if (existingCategory && existingCategory.id !== category.id) {
            return res.status(409).json({
                success: false,
                message: 'Category name already exists'
            });
        }
    }

    await category.update({
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description })
    });

    return res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: category
    });
});


// Get All Categories
const getCategories = asyncHandler(async (req, res) => {
    const categories = await Category.findAll({
        order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({
        success: true,
        count: categories.length,
        data: categories
    });
});


// Get Single Category
const getCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const category = await Category.findByPk(id);

    if (!category) {
        return res.status(404).json({
            success: false,
            message: 'Category not found'
        });
    }

    return res.status(200).json({
        success: true,
        data: category
    });
});


module.exports = {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory
};
