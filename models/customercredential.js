
"use strict";

module.exports = (sequelize, DataTypes) => {
  const CustomerCredential = sequelize.define(
    "CustomerCredential",
    {
      credential_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      customer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      },

      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      is_email_verified: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      last_login_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      password_changed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "customer_credentials",
      timestamps: true,
      underscored: true,
    }
  );

  CustomerCredential.associate = (models) => {
    CustomerCredential.belongsTo(models.Customer, {
      foreignKey: "customer_id",
      as: "customer",
    });
  };

  return CustomerCredential;
};
