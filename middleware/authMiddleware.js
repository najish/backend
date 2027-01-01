
'use strict';

const jwt = require('jsonwebtoken');

const { Customer } = require('../models/index.js');
const AppError = require('../utils/AppError.js');

const authenticate = async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(
      new AppError(
        'Authentication token is required',
        401,
        'TOKEN_REQUIRED'
      )
    );
  }

  const token = authorization.split(' ')[1];

  if (!token) {
    return next(
      new AppError('Invalid authorization header', 401, 'INVALID_TOKEN')
    );
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'ecommerce-api',
      audience: 'ecommerce-client',
    });

    const customer = await Customer.findByPk((decoded.sub), {
      attributes: ['id', 'fullName', 'email'],
    }); 

    if (!customer) {
      throw new AppError(
        'Customer account no longer exists',
        401,
        'CUSTOMER_NOT_FOUND'
      );
    }

    req.user = customer;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (
      error.name === 'TokenExpiredError' ||
      error.name === 'JsonWebTokenError' ||
      error.name === 'NotBeforeError'
    ) {
      return next(
        new AppError(
          'Invalid or expired authentication token',
          401,
          'INVALID_TOKEN'
        )
      );
    }

    return next(error);
  }
};

module.exports = {
  authenticate,
};
