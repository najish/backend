'use strict';

const products = [
  { categorySlug: 'electronics', name: 'Wireless Headphones', slug: 'wireless-headphones', sku: 'ELEC-HEAD-001', description: 'Over-ear wireless headphones', price: '79.99', stock_quantity: 25, is_active: true },
  { categorySlug: 'home-kitchen', name: 'Ceramic Mug', slug: 'ceramic-mug', sku: 'HOME-MUG-001', description: 'Everyday ceramic mug', price: '12.50', stock_quantity: 80, is_active: true },
  { categorySlug: 'clothing', name: 'Cotton T-Shirt', slug: 'cotton-t-shirt', sku: 'CLOTH-TS-001', description: 'Basic cotton t-shirt', price: '19.99', stock_quantity: 50, is_active: true },
];

module.exports = {
  async up(queryInterface) {
    const categories = await queryInterface.sequelize.query('SELECT id, slug FROM categories WHERE slug IN (:slugs)', {
      replacements: { slugs: [...new Set(products.map((row) => row.categorySlug))] },
      type: queryInterface.sequelize.QueryTypes.SELECT,
    });
    const categoryIds = new Map(categories.map((row) => [row.slug, row.id]));
    if (categoryIds.size !== new Set(products.map((row) => row.categorySlug)).size) {
      throw new Error('Required product seed categories are missing');
    }
    await queryInterface.bulkInsert('products', products.map(({ categorySlug, ...row }) => ({
      ...row, category_id: categoryIds.get(categorySlug), createdAt: new Date(), updatedAt: new Date(),
    })));
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('products', { slug: { [Sequelize.Op.in]: products.map((row) => row.slug) } });
  },
};
