const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { Customer, Role } = require('../models');

// ADMIN LOGIN
const login = async (req, res, next) => {

    try {

        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find customer
        const customer = await Customer.findOne({
            where: { email }
        });

        if (!customer) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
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

        // Fetch assigned roles
        const roles = await customer.getRoles();

        const roleNames = roles.map(role => role.name);

        // Verify admin role
        const isAdmin = roleNames.some(role =>
            ['admin','super_admin'].includes(role)
        );

        if (!isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to access the admin panel'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: customer.id,
                roles: roleNames,
                tokenType: 'admin'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Admin login successful',
            token,
            admin: {
                id: customer.id,
                fullName: customer.fullName,
                email: customer.email,
                roles: roleNames
            }
        });

    } catch (error) {
        next(error);
    }
};


// ADMIN SIGNUP
const signup = async (req, res, next) => {

    try {

        const { fullName, email, password } = req.body;

        // Validate input
        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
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
                message: 'Email is already registered'
            });
        }

        // Find ADMIN role
        const adminRole = await Role.findOne({
            where: { name: 'ADMIN' }
        });

        if (!adminRole) {
            return res.status(500).json({
                success: false,
                message: 'ADMIN role is not configured'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create customer and assign role atomically
        const result = await Customer.sequelize.transaction(async (transaction) => {

            const customer = await Customer.create(
                {
                    fullName,
                    email,
                    passwordHash
                },
                { transaction }
            );

            await customer.addRole(adminRole, { transaction });

            return customer;
        });

        return res.status(201).json({
            success: true,
            message: 'Admin account created successfully',
            admin: {
                id: result.id,
                fullName: result.fullName,
                email: result.email,
                role: 'ADMIN'
            }
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    login,
    signup
};