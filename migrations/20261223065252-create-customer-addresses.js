
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('customer_addresses', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      customer_id: {
        type: Sequelize.INTEGER, // Match customers.id
        allowNull: false,
        references: {
          model: 'customers',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },

      address_type: {
        type: Sequelize.ENUM('billing', 'shipping', 'both'),
        allowNull: false,
        defaultValue: 'shipping',
      },


      full_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      phone: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },

      address_line1: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      address_line2: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      landmark: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },

      city: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      state: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      postal_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },

      country: {
        type: Sequelize.STRING(100),
        allowNull: false,
        defaultValue: 'India',
      },

      is_default: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
        ),
      },
    });

    await queryInterface.addIndex(
      'customer_addresses',
      ['customer_id']
    );

    await queryInterface.addIndex(
      'customer_addresses',
      ['customer_id', 'is_default']
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('customer_addresses');
  },
};
