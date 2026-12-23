
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn(
      'customer_addresses',
      'id',
      {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn(
      'customer_addresses',
      'id',
      {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
      }
    );
  },
};
