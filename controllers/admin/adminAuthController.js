const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const asyncHandler = require('../../middleware/asyncHandler');

const { Customer, Role } = require('../../models/index.js');


// ADMIN LOGIN
const login = asyncHandler(async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    // Find customer with assigned roles
    const customer = await Customer.findOne({
        where: { email },
        attributes: [
            'id',
            'fullName',
            'email',
            'passwordHash'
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

    if (!customer) {
        return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
    }

    // Check whether customer has admin privileges
    const isAdmin = customer.roles.some(role =>
        ['admin', 'super_admin'].includes(role.name)
    );

    if (!isAdmin) {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }
    // Verify password
    const isPasswordValid = await bcrypt.compare(
        password,
        customer.passwordHash
    );

    if (!isPasswordValid) {
        return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
    }

    // Generate admin JWT
    const token = jwt.sign(
        {
            id: customer.id,
            tokenType: 'admin'
        },
        process.env.AMDIN_JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );

    res.status(200).json({
        success: true,
        message: 'Admin login successful',
        data: {
            token,
            admin: {
                id: customer.id,
                fullName: customer.fullName,
                email: customer.email,
                roles: customer.roles.map(role => role.name)
            }
        }
    });

});


// ADMIN SIGNUP
const signup = asyncHandler(async (req, res) => {

    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Full name, email and password are required'
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: 'Password must contain at least 8 characters'
        });
    }

    // Check existing customer
    const existingCustomer = await Customer.findOne({
        where: { email }
    });

    if (existingCustomer) {
        return res.status(409).json({
            success: false,
            message: 'Email already registered'
        });
    }

    // Find ADMIN role
    const adminRole = await Role.findOne({
        where: { name: 'admin' }
    });

    if (!adminRole) {
        return res.status(500).json({
            success: false,
            message: 'ADMIN role not configured'
        });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create customer
    const customer = await Customer.create({
        fullName,
        email,
        passwordHash,
        is_active: true
    });

    // Assign ADMIN role
    await customer.addRole(adminRole);

    res.status(201).json({
        success: true,
        message: 'Admin account created successfully',
        data: {
            id: customer.id,
            fullName: customer.fullName,
            email: customer.email,
            role: 'ADMIN'
        }
    });

});

module.exports = {
    login,
    signup
};