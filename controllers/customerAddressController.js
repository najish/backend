
'use strict';

const { sequelize, CustomerAddress } = require('../models/index.js');
const AppError = require('../utils/AppError.js');

const ALLOWED_ADDRESS_TYPES = ['billing', 'shipping', 'both'];

const ADDRESS_FIELDS = [
    'address_type',
    'full_name',
    'phone',
    'address_line1',
    'address_line2',
    'landmark',
    'city',
    'state',
    'postal_code',
    'country'
];

const validateAddress = (data) => {
    // if (
    //     data.address_type !== undefined &&
    //     !ALLOWED_ADDRESS_TYPES.includes(data)
    // ) {
    //     throw new AppError(
    //         'address_type must be billing, shipping, or both.',
    //         400,
    //         'INVALID_ADDRESS_TYPE'
    //     );
    // }

    const requiredFields = [
        'full_name',
        'phone',
        'address_line1',
        'city',
        'state',
        'postal_code',
        'country'
    ];

    for (const field of requiredFields) {
        if (
            data[field] !== undefined &&
            (typeof data[field] !== 'string' || !data[field].trim())
        ) {
            throw new AppError(
                `${field} cannot be empty.`,
                400,
                'INVALID_ADDRESS_FIELD'
            );
        }
    }

    if (data.phone !== undefined && data.phone.trim().length > 30) {
        throw new AppError('Phone number is too long.', 400, 'INVALID_PHONE');
    }

    if (data.postal_code !== undefined && data.postal_code.trim().length > 20) {
        throw new AppError('Postal code is too long.', 400, 'INVALID_POSTAL_CODE');
    }
};

const getAddressPayload = (data) => {
    const payload = {};

    for (const field of ADDRESS_FIELDS) {
        if (data[field] !== undefined) {
            payload[field] =
                typeof data[field] === 'string'
                    ? data[field].trim()
                    : data[field];
        }
    }

    return payload;
};

// POST /api/customer-addresses
const createAddress = async (req, res) => {
    const payload = getAddressPayload(req.body);
    console.log(payload)
    validateAddress(payload);

    const requiredFields = [
        'full_name',
        'phone',
        'address_line1',
        'city',
        'state',
        'postal_code',
        'country'
    ];

    for (const field of requiredFields) {
        if (!payload[field]) {
            throw new AppError(
                `${field} is required.`,
                400,
                'REQUIRED_ADDRESS_FIELD'
            );
        }
    }

    if (!payload.address_type) {
        payload.address_type = 'shipping';
    }

    const shouldBeDefault = req.body.is_default === true;

    const transaction = await sequelize.transaction();

    try {
        const existingCount = await CustomerAddress.count({
            where: { customer_id: req.user.id },
            transaction
        });

        if (shouldBeDefault || existingCount === 0) {
            await CustomerAddress.update(
                { is_default: false },
                {
                    where: { customer_id: req.user.id },
                    transaction
                }
            );
        }

        const address = await CustomerAddress.create(
            {
                ...payload,
                customer_id: req.user.id,
                is_default: shouldBeDefault || existingCount === 0
            },
            { transaction }
        );

        await transaction.commit();

        return res.status(201).json({
            success: true,
            message: 'Address created successfully.',
            data: address
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

// GET /api/customer-addresses
const getAddresses = async (req, res) => {
    const addresses = await CustomerAddress.findAll({
        order: [
            ['is_default', 'DESC'],
            ['createdAt', 'DESC']
        ]
    });

    return res.status(200).json({
        success: true,
        count: addresses.length,
        data: addresses
    });
};

// GET /api/customer-addresses/:id
const getAddress = async (req, res) => {
    const address = await CustomerAddress.findOne({
        where: {
            id: req.params.id,
            customer_id: req.user.id
        }
    });

    if (!address) {
        throw new AppError('Address not found.', 404, 'ADDRESS_NOT_FOUND');
    }

    return res.status(200).json({
        success: true,
        data: address
    });
};


const getCustomerAddress = async (req, res) => {
  try {
    const customer_id = req.params.id;

    const customer_addresses = await CustomerAddress.findAll({
      where: {
        customer_id: customer_id
      }
    });

    if (!customer_addresses.length) {
      return res.status(404).json({
        success: false,
        message: 'No addresses found for this customer'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer addresses fetched successfully',
      data: customer_addresses
    });

  } catch (error) {
    console.error('Error fetching customer addresses:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// PUT /api/customer-addresses/:id
const updateAddress = async (req, res) => {
    const payload = getAddressPayload(req.body);

    validateAddress(payload);

    if (Object.keys(payload).length === 0 && req.body.is_default !== true) {
        throw new AppError(
            'Provide at least one field to update.',
            400,
            'EMPTY_UPDATE'
        );
    }

    const transaction = await sequelize.transaction();

    try {
        const address = await CustomerAddress.findOne({
            where: {
                id: req.params.id,
                customer_id: req.user.id
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!address) {
            throw new AppError('Address not found.', 404, 'ADDRESS_NOT_FOUND');
        }

        if (req.body.is_default === true) {
            await CustomerAddress.update(
                { is_default: false },
                {
                    where: { customer_id: req.user.id },
                    transaction
                }
            );
        }

        await address.update(
            {
                ...payload,
                ...(req.body.is_default === true ? { is_default: true } : {})
            },
            { transaction }
        );

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Address updated successfully.',
            data: address
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

// PATCH /api/customer-addresses/:id/default
const setDefaultAddress = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const address = await CustomerAddress.findOne({
            where: {
                id: req.params.id,
                customer_id: req.user.id
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!address) {
            throw new AppError('Address not found.', 404, 'ADDRESS_NOT_FOUND');
        }

        await CustomerAddress.update(
            { is_default: false },
            {
                where: { customer_id: req.user.id },
                transaction
            }
        );

        await address.update({ is_default: true }, { transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Default address updated successfully.',
            data: address
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

// DELETE /api/customer-addresses/:id
const deleteAddress = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const address = await CustomerAddress.findOne({
            where: {
                id: req.params.id,
                customer_id: req.user.id
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!address) {
            throw new AppError('Address not found.', 404, 'ADDRESS_NOT_FOUND');
        }

        // Existing orders may reference this address.
        const orderCount = await address.countOrders({ transaction });

        if (orderCount > 0) {
            throw new AppError(
                'This address is linked to existing orders and cannot be deleted.',
                409,
                'ADDRESS_IN_USE'
            );
        }

        const wasDefault = address.is_default;

        await address.destroy({ transaction });

        if (wasDefault) {
            const replacement = await CustomerAddress.findOne({
                where: { customer_id: req.user.id },
                order: [['createdAt', 'DESC']],
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (replacement) {
                await replacement.update({ is_default: true }, { transaction });
            }
        }

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Address deleted successfully.'
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};


const deleteCustomerAddressWithId = async (req, res) => {
  try {
    const customerId = req.user.id;
    const addressId = Number(req.params.id);

    // 1. Validate address ID
    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        message: 'Invalid address ID'
      });
    }

    // 2. Validate customer existence
    const customer = await Customer.findByPk(customerId);

    if (!customer) {
      return res.status(404).json({
        message: 'Customer not found'
      });
    }

    // 3. Find address belonging to this customer
    const customerAddress = await CustomerAddress.findOne({
      where: {
        id: addressId,
        customer_id: customerId
      }
    });

    if (!customerAddress) {
      return res.status(404).json({
        message: 'Customer address not found'
      });
    }

    // 4. Delete the address
    await customerAddress.destroy();

    return res.status(200).json({
      message: 'Customer address deleted successfully'
    });

  } catch (error) {
    console.error('Delete customer address error:', error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};


module.exports = {
    createAddress,
    getAddresses,
    getAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress,
    getCustomerAddress,
    deleteCustomerAddressWithId
};
