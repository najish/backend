
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payments', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      order_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'orders',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      payment_method: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },

      transaction_id: {
        type: Sequelize.STRING(150),
        allowNull: true,
        unique: true,
      },

      amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },

      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'INR',
      },

      payment_status: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: 'pending',
      },

      gateway_response: {
        type: Sequelize.JSON,
        allowNull: true,
      },

      paid_at: {
        type: Sequelize.DATE,
        allowNull: true,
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

    await queryInterface.addIndex('payments', ['order_id']);

    await queryInterface.addIndex(
      'payments',
      ['payment_status', 'createdAt']
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('payments');
  },
};
