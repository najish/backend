
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.dropTable('CustomerAddresses');
  },

  async down() {
    throw new Error(
      'CustomerAddresses was an accidental table. ' +
      'Restore manually if rollback is required.'
    );
  },
};
