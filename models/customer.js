
'use strict';

import { Model } from 'sequelize';

const customerFactory = (sequelize, DataTypes) => {
    class Customer extends Model {
        static associate(models) {
            // Future associations:
            // Customer.hasMany(models.Order);
            // Customer.hasMany(models.CustomerAddress);
            Customer.hasOne(models.CustomerCredential, {
                foreignKey: "customer_id",
                as: "credentials",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
            });
        }
    }

    Customer.init(
        {
            fullName: {
                type: DataTypes.STRING(150),
                allowNull: false
            },

            email: {
                type: DataTypes.STRING(150),
                allowNull: false,
                unique: true,
                validate: {
                    notEmpty: true,
                    isEmail: true
                }
            },

            passwordHash: {
                type: DataTypes.STRING(255),
                allowNull: false
            }
        },
        {
            sequelize,
            modelName: 'Customer',
            tableName: 'customers',
            timestamps: true
        }
    );

    return Customer;
};

export default customerFactory;
