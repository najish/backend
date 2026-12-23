
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('coupons', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      coupon_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },

      description: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      discount_type: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },

      discount_value: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },

      minimum_order_amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      maximum_discount_amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },

      usage_limit: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },

      used_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      starts_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      expires_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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
      'coupons',
      ['is_active', 'expires_at']
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('coupons');
  },
};
