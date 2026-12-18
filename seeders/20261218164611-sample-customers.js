
'use strict';

const bcrypt = require('bcrypt');

const customers = [
  ['Aarav Sharma', 'aarav.sharma@example.com'],
  ['Priya Verma', 'priya.verma@example.com'],
  ['Rahul Kumar', 'rahul.kumar@example.com'],
  ['Sneha Patel', 'sneha.patel@example.com'],
  ['Arjun Singh', 'arjun.singh@example.com'],
  ['Ananya Gupta', 'ananya.gupta@example.com'],
  ['Vikram Reddy', 'vikram.reddy@example.com'],
  ['Neha Joshi', 'neha.joshi@example.com'],
  ['Rohan Mehta', 'rohan.mehta@example.com'],
  ['Ishita Das', 'ishita.das@example.com'],
  ['Kabir Khan', 'kabir.khan@example.com'],
  ['Meera Nair', 'meera.nair@example.com'],
  ['Aditya Mishra', 'aditya.mishra@example.com'],
  ['Pooja Yadav', 'pooja.yadav@example.com'],
  ['Karan Malhotra', 'karan.malhotra@example.com'],
  ['Ayesha Ali', 'ayesha.ali@example.com'],
  ['Siddharth Roy', 'siddharth.roy@example.com'],
  ['Riya Chatterjee', 'riya.chatterjee@example.com'],
  ['Manish Thakur', 'manish.thakur@example.com'],
  ['Zoya Ahmed', 'zoya.ahmed@example.com']
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const passwordHash = await bcrypt.hash('Test@12345', 12);

    const customerRecords = customers.map(([fullName, email]) => ({
      fullName,
      email,
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    await queryInterface.bulkInsert(
      'customers',
      customerRecords,
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    const emails = customers.map(([, email]) => email);

    await queryInterface.bulkDelete(
      'customers',
      {
        email: {
          [Sequelize.Op.in]: emails
        }
      },
      {}
    );
  }
};
