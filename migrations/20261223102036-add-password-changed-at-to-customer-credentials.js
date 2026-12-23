
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      'customer_credentials',
      'password_changed_at',
      {
        type: Sequelize.DATE,
        allowNull: true,
        after: 'last_login_at',
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.removeColumn(
      'customer_credentials',
      'password_changed_at'
    );
  },
};
