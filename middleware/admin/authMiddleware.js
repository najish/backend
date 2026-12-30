const jwt = require('jsonwebtoken');

const { Customer, Role } = require('../../models');

const asyncHandler = require('../asyncHandler');


const protectAdmin = asyncHandler(async (req, res, next) => {

    const authHeader = req.headers.authorization;

    // Check Authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Authorization token required'
        });
    }

    const token = authHeader.split(' ')[1];

    // Verify JWT
    let decoded;

    try {
        decoded = jwt.verify(token, process.env.AMDIN_JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }

    // Ensure token belongs to admin authentication
    if (decoded.tokenType !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Invalid admin token'
        });
    }

    // Fetch current admin from database
    const admin = await Customer.findByPk(decoded.id, {
        attributes: [
            'id',
            'fullName',
            'email'
        ],
        include: [{
            model: Role,
            as: 'roles',
            attributes: ['id', 'name'],
            through: {
                attributes: []
            }
        }]
    });

    if (!admin) {
        return res.status(401).json({
            success: false,
            message: 'Admin account not found'
        });
    }

    // Validate current admin roles
    const isAdmin = admin.roles.some(role =>
        ['admin', 'super_admin'].includes(role.name)
    );

    if (!isAdmin) {
        return res.status(403).json({
            success: false,
            message: 'Admin privileges required'
        });
    }

    // Attach admin to request
    req.admin = admin;

    next();

});

module.exports = {
    protectAdmin
};