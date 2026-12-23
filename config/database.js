// Compatibility export for any legacy CommonJS consumers. Keep settings aligned
// with config/config.cjs and config/connectDB.js.
const { Sequelize } = require('sequelize');
require('dotenv').config();

module.exports = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST || 'mysql_container',
  port: Number(process.env.DB_PORT || 3306),
  dialect: process.env.DB_DIALECT || 'mysql',
  dialectOptions: { allowPublicKeyRetrieval: true },
  logging: false,
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
});
