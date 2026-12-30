
'use strict';

const db = require('../models');

async function assignSuperAdmin() {

    const transaction = await db.sequelize.transaction();

    try {

        const customerId = 28;

        // Find customer
        const customer = await db.Customer.findByPk(customerId, {
            transaction
        });

        if (!customer) {
            throw new Error(`Customer ${customerId} not found`);
        }

        // Find super_admin role
        const superAdminRole = await db.Role.findOne({
            where: {
                name: 'super_admin'
            },
            transaction
        });

        if (!superAdminRole) {
            throw new Error('super_admin role not found. Run RBAC seeder first.');
        }

        // Assign role without creating duplicates
        await db.CustomerRole.findOrCreate({
            where: {
                customer_id: customerId,
                role_id: superAdminRole.id
            },
            defaults: {
                customer_id: customerId,
                role_id: superAdminRole.id
            },
            transaction
        });

        await transaction.commit();

        console.log('Super Admin role assigned successfully!');
        console.log('Customer ID:', customer.id);
        console.log('Customer Name:', customer.fullName);
        console.log('Email:', customer.email);
        console.log('Role:', superAdminRole.name);

    } catch (error) {

        await transaction.rollback();

        console.error('Assignment failed:', error);

        process.exitCode = 1;

    } finally {

        await db.sequelize.close();

    }
}

assignSuperAdmin();
