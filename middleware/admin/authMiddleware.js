'use strict';

const jwt = require('jsonwebtoken');
const AppError = require('../../utils/AppError.js');
const asyncHandler = require('../asyncHandler.js');

const {
    Customer,
    Role
} = require('../../models/index.js');

// Verify admin authentication
const protectAdmin = asyncHandler(async (req, res, next) => {

    // 1. Extract JWT
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AppError(
            'Authentication required. Please login as admin.',
            401,
            'ADMIN_UNAUTHORIZED'
        );
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        throw new AppError(
            'Invalid authentication token.',
            401,
            'INVALID_TOKEN'
        );
    }

    // 2. Verify JWT
    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        throw new AppError(
            'Invalid or expired admin token.',
            401,
            'INVALID_TOKEN'
        );
    }

    if (!decoded.id) {
        throw new AppError(
            'Invalid token payload.',
            401,
            'INVALID_TOKEN'
        );
    }

    // 3. Fetch customer and assigned roles
    const customer = await Customer.findByPk(decoded.id, {
        attributes: ['id', 'fullName', 'email'],
        include: [
            {
                model: Role,
                as: 'roles',
                attributes: ['id', 'name'],
                through: {
                    attributes: []
                }
            }
        ]
    });

    if (!customer) {
        throw new AppError(
            'Customer account not found.',
            401,
            'CUSTOMER_NOT_FOUND'
        );
    }

    // 4. Convert Sequelize instance to plain object
    const admin = customer.get({ plain: true });

    // 5. Verify admin role
    const adminRoles = admin.roles.filter(role =>
        ['admin', 'super_admin'].includes(role.name)
    );

    if (adminRoles.length === 0) {
        throw new AppError(
            'Access denied. Admin privileges required.',
            403,
            'ADMIN_ACCESS_DENIED'
        );
    }

    // 6. Attach authenticated customer to request
    req.admin = {
        id: admin.id,
        fullName: admin.fullName,
        email: admin.email,
        roles: admin.roles
    };

    next();
});

module.exports = {
    protectAdmin
};
