'use strict';

const db = require('../models');

const roles = [
    {
        name: 'super_admin',
        description: 'Complete access to the entire application'
    },
    {
        name: 'admin',
        description: 'General application administration'
    },
    {
        name: 'product_manager',
        description: 'Manage products and categories'
    },
    {
        name: 'order_manager',
        description: 'Manage customer orders'
    },
    {
        name: 'support_agent',
        description: 'Manage customer support operations'
    },
    {
        name: 'viewer',
        description: 'Read-only application access'
    }
];

const permissions = [
    'dashboard.view',

    'products.create',
    'products.read',
    'products.update',
    'products.delete',

    'categories.create',
    'categories.read',
    'categories.update',
    'categories.delete',

    'orders.read',
    'orders.update',
    'orders.cancel',

    'customers.read',
    'customers.update',
    'customers.delete',

    'admins.create',
    'admins.read',
    'admins.update',
    'admins.delete',

    'roles.assign',
    'roles.manage',
    'permissions.manage'
];

const rolePermissions = {

    super_admin: permissions,

    admin: permissions.filter(permission =>
        ![
            'admins.delete',
            'roles.manage',
            'permissions.manage'
        ].includes(permission)
    ),

    product_manager: [
        'dashboard.view',
        'products.create',
        'products.read',
        'products.update',
        'products.delete',
        'categories.create',
        'categories.read',
        'categories.update',
        'categories.delete'
    ],

    order_manager: [
        'dashboard.view',
        'orders.read',
        'orders.update',
        'orders.cancel'
    ],

    support_agent: [
        'dashboard.view',
        'orders.read',
        'customers.read',
        'customers.update'
    ],

    viewer: [
        'dashboard.view',
        'products.read',
        'categories.read',
        'orders.read',
        'customers.read',
        'admins.read'
    ]

};

async function seedRBAC() {

    const transaction = await db.sequelize.transaction();

    try {

        console.log('Starting RBAC seeding...');

        // 1. Create roles
        const roleRecords = {};

        for (const roleData of roles) {

            const [role] = await db.Role.findOrCreate({
                where: {
                    name: roleData.name
                },
                defaults: roleData,
                transaction
            });

            roleRecords[roleData.name] = role;

            console.log(`Role processed: ${roleData.name}`);
        }

        // 2. Create permissions
        const permissionRecords = {};

        for (const permissionName of permissions) {

            const [permission] = await db.Permission.findOrCreate({
                where: {
                    name: permissionName
                },
                defaults: {
                    name: permissionName,
                    description: `Permission to ${permissionName.replace('.', ' ')}`
                },
                transaction
            });

            permissionRecords[permissionName] = permission;
        }

        console.log('Permissions processed successfully');

        // 3. Assign permissions to roles
        for (const [roleName, permissionNames] of Object.entries(rolePermissions)) {

            const role = roleRecords[roleName];

            const permissionIds = permissionNames.map(
                name => permissionRecords[name].id
            );

            await role.setPermissions(permissionIds, {
                transaction
            });

            console.log(`Permissions assigned to: ${roleName}`);
        }

        await transaction.commit();

        console.log('--------------------------------');
        console.log('RBAC seeding completed!');
        console.log('Roles:', roles.length);
        console.log('Permissions:', permissions.length);
        console.log('--------------------------------');

    } catch (error) {

        await transaction.rollback();

        console.error('RBAC seeding failed:', error);

        process.exitCode = 1;

    } finally {

        await db.sequelize.close();

    }
}

seedRBAC();