
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipments', {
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

      courier_name: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      tracking_number: {
        type: Sequelize.STRING(150),
        allowNull: true,
        unique: true,
      },

      shipment_status: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: 'pending',
      },

      shipped_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      estimated_delivery_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      delivered_at: {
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

    await queryInterface.addIndex('shipments', ['order_id']);

    await queryInterface.addIndex(
      'shipments',
      ['shipment_status']
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipments');
  },
};
