'use strict';

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Electronic devices and accessories', is_active: true },
  { name: 'Home and Kitchen', slug: 'home-kitchen', description: 'Home and kitchen essentials', is_active: true },
  { name: 'Clothing', slug: 'clothing', description: 'Clothing and apparel', is_active: true },
];

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('categories', categories.map((row) => ({ ...row, createdAt: new Date(), updatedAt: new Date() })));
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('categories', { slug: { [Sequelize.Op.in]: categories.map((row) => row.slug) } });
  },
};
