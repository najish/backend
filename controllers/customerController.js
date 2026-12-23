
'use strict';

const { Customer } = require('../models/index.js');

// GET /api/customers
const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      attributes: { exclude: ['passwordHash'] },
    });

    return res.status(200).json({
      success: true,
      message: 'Customers fetched successfully',
      count: customers.length,
      data: customers,
    });
  } catch (err) {
    console.error('Get customers error:', err);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch customers',
    });
  }
};

// GET /api/customers/:id
const getCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await Customer.findByPk(id, {
      attributes: { exclude: ['passwordHash'] },
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer fetched successfully',
      data: customer,
    });
  } catch (err) {
    console.error('Get customer error:', err);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch customer',
    });
  }
};

// POST /api/customers
const createCustomer = async (req, res) => {
  try {
    const { fullName, email, passwordHash } = req.body;

    if (!fullName || !email || !passwordHash) {
      return res.status(400).json({
        success: false,
        message: 'fullName, email and passwordHash are required',
      });
    }

    const customer = await Customer.create({
      fullName,
      email,
      passwordHash,
    });

    return res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
      },
    });
  } catch (err) {
    console.error('Create customer error:', err);

    return res.status(400).json({
      success: false,
      message: 'Failed to create customer',
    });
  }
};

// PUT /api/customers/:id
const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email } = req.body;

    const customer = await Customer.findByPk(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    await customer.update({
      ...(fullName !== undefined && { fullName }),
      ...(email !== undefined && { email }),
    });

    return res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
      },
    });
  } catch (err) {
    console.error('Update customer error:', err);

    return res.status(400).json({
      success: false,
      message: 'Failed to update customer',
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
        message: 'Customer not found',
      });
    }

    await customer.destroy();

    return res.status(200).json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (err) {
    console.error('Delete customer error:', err);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete customer',
    });
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
