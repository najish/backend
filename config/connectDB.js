
'use strict';

require('dotenv').config();

const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || 'mysql_container',

    port: Number(process.env.DB_PORT || 3306),

    dialect: process.env.DB_DIALECT || 'mysql',

    dialectOptions: {
      allowPublicKeyRetrieval: true,
    },

    logging: false,

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();

    console.log('MySQL database connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error.message);
    throw error;
  }
};

module.exports = {
  sequelize,
  connectDB,
};
