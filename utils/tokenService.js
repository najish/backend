
'use strict';

const jwt = require('jsonwebtoken');

const generateAccessToken = (customer) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    {
      sub: String(customer.id),
      email: customer.email,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      issuer: 'ecommerce-api',
      audience: 'ecommerce-client',
    }
  );
};

module.exports = {
  generateAccessToken,
};
