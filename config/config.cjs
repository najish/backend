require('dotenv').config();

const database = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.SEQUELIZE_CLI_DB_HOST || process.env.DB_HOST || 'mysql_container',
  port: Number(process.env.DB_PORT || 3306),
  dialect: process.env.DB_DIALECT || 'mysql',
  dialectOptions: { allowPublicKeyRetrieval: true },
  logging: false,
};

module.exports = {
  development: database,
  test: database,
  production: database,
};
