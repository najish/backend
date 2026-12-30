
module.exports = (sequelize, DataTypes) => {

    const CustomerRole = sequelize.define('CustomerRole', {

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        customer_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        role_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }

    }, {
        tableName: 'customer_roles',
        timestamps: true
    });

    return CustomerRole;
};
