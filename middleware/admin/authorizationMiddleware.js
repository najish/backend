'use strict';

const AppError = require('../../utils/AppError.js');
const asyncHandler = require('../asyncHandler.js');

const {
    Customer,
    Role,
    Permission
} = require('../../models/index.js');

// Check whether customer has required permissions
const authorize = (...requiredPermissions) => {

    return asyncHandler(async (req, res, next) => {

        // 1. Check authentication
        if (!req.admin) {
            throw new AppError(
                'Authentication required.',
                401,
                'ADMIN_UNAUTHORIZED'
            );
        }

        // 2. Validate required permissions
        if (
            requiredPermissions.length === 0 ||
            requiredPermissions.some(permission =>
                typeof permission !== 'string' || !permission.trim()
            )
        ) {
            throw new AppError(
                'Required permissions are not configured.',
                500,
                'PERMISSION_CONFIGURATION_ERROR'
            );
        }

        // 3. Fetch current permissions from database
        const customer = await Customer.findByPk(req.admin.id, {
            attributes: ['id'],
            include: [
                {
                    model: Role,
                    as: 'roles',
                    attributes: ['id'],
                    through: {
                        attributes: []
                    },
                    include: [
                        {
                            model: Permission,
                            as: 'permissions',
                            attributes: ['name'],
                            through: {
                                attributes: []
                            }
                        }
                    ]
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

        // 4. Collect unique permissions
        const customerPermissions = new Set(
            customer.roles.flatMap(role =>
                role.permissions.map(permission => permission.name)
            )
        );

        // 5. Check required permissions
        const hasPermission = requiredPermissions.every(
            permission => customerPermissions.has(permission)
        );

        if (!hasPermission) {
            throw new AppError(
                'You do not have permission to perform this operation.',
                403,
                'INSUFFICIENT_PERMISSION'
            );
        }

        // 6. Continue
        next();
    });
};

module.exports = {
    authorize
};