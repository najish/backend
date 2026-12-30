const db = require('./models');

async function testRBAC() {

    try {

        await db.sequelize.authenticate();

        console.log('Database connected successfully');

        const customer = await db.Customer.findOne({
            include: [
                {
                    model: db.Role,
                    as: 'roles',
                    include: [
                        {
                            model: db.Permission,
                            as: 'permissions'
                        }
                    ]
                }
            ]
        });

        console.log(
            JSON.stringify(customer, null, 2)
        );

    } catch (error) {

        console.error('RBAC test failed:', error);

    } finally {

        await db.sequelize.close();

    }
}

testRBAC();