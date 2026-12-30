
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("categories", [
      {
        name: "Electronics",
        slug: "electronics",
        description: "Explore smartphones, laptops, gadgets and electronic accessories.",
        image_url: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Fashion",
        slug: "fashion",
        description: "Discover the latest clothing, footwear and fashion trends.",
        image_url: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Home & Kitchen",
        slug: "home-kitchen",
        description: "Everything you need for your home and kitchen.",
        image_url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Beauty & Personal Care",
        slug: "beauty-personal-care",
        description: "Beauty products and personal care essentials.",
        image_url: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Sports & Fitness",
        slug: "sports-fitness",
        description: "Sports equipment, fitness accessories and activewear.",
        image_url: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Books",
        slug: "books",
        description: "Explore books across technology, education and entertainment.",
        image_url: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Grocery",
        slug: "grocery",
        description: "Fresh groceries and everyday household essentials.",
        image_url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Accessories",
        slug: "accessories",
        description: "Watches, bags, sunglasses and lifestyle accessories.",
        image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("categories", {
      slug: [
        "electronics",
        "fashion",
        "home-kitchen",
        "beauty-personal-care",
        "sports-fitness",
        "books",
        "grocery",
        "accessories",
      ],
    });
  },
};
