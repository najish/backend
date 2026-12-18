
import { sequelize } from '../config/connectDB.js';
import customerFactory from '../models/customer.js';

const Customer = customerFactory(sequelize, sequelize.Sequelize.DataTypes);

// GET /api/customers
const getCustomers = async (req, res) => {
    try {
        const customers = await Customer.findAll();

        const result = customers.map((customer) => {
            const { passwordHash, ...customerData } = customer.toJSON();
            return customerData;
        });

        return res.status(200).json({
            success: true,
            message: "Customers fetched successfully",
            count: result.length,
            data: result
        });

    } catch (err) {
        console.error("Get customers error:", err);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch customers",
            error: err.message
        });
    }
};


// GET /api/customers/:id
const getCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findByPk(id);
        const {passwordHash, ...result} = customer.toJSON()
        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Customer fetched successfully",
            data: result
        });

    } catch (err) {
        console.error("Get customer error:", err);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch customer",
            error: err.message
        });
    }
};


// POST /api/customers
const createCustomer = async (req, res) => {
    try {
        const customerData = req.body;

        const customer = await Customer.create(customerData);

        return res.status(201).json({
            success: true,
            message: "Customer created successfully",
            data: customer
        });

    } catch (err) {
        console.error("Create customer error:", err);

        return res.status(400).json({
            success: false,
            message: "Failed to create customer",
            error: err.message
        });
    }
};


// PUT /api/customers/:id
const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findByPk(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        await customer.update(req.body);

        return res.status(200).json({
            success: true,
            message: "Customer updated successfully",
            data: customer
        });

    } catch (err) {
        console.error("Update customer error:", err);

        return res.status(400).json({
            success: false,
            message: "Failed to update customer",
            error: err.message
        });
    }
};


// DELETE /api/customers/:id
const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findByPk(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        await customer.destroy();

        return res.status(200).json({
            success: true,
            message: "Customer deleted successfully"
        });

    } catch (err) {
        console.error("Delete customer error:", err);

        return res.status(500).json({
            success: false,
            message: "Failed to delete customer",
            error: err.message
        });
    }
};


export {
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer
};
