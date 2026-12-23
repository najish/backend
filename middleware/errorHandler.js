
'use strict';

const {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
} = require('sequelize');

const AppError = require('../utils/AppError.js');

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err.type === 'entity.parse.failed') {
    error = new AppError(
      'Invalid JSON request body',
      400,
      'INVALID_JSON'
    );
  } else if (err instanceof UniqueConstraintError) {
    error = new AppError(
      'A record with this value already exists',
      409,
      'DUPLICATE_RECORD',
      err.errors.map((item) => ({
        field: item.path,
        message: 'Value must be unique',
      }))
    );
  } else if (err instanceof ForeignKeyConstraintError) {
    error = new AppError(
      'Related record does not exist or cannot be modified',
      409,
      'FOREIGN_KEY_CONSTRAINT'
    );
  } else if (err instanceof ValidationError) {
    error = new AppError(
      'Database validation failed',
      400,
      'VALIDATION_ERROR',
      err.errors.map((item) => ({
        field: item.path,
        message: item.message,
      }))
    );
  }

  const statusCode = error.statusCode || 500;
  const isOperational = error.isOperational === true;

  const log = {
    level: statusCode >= 500 ? 'error' : 'warn',
    requestId: req.id || null,
    method: req.method,
    path: req.originalUrl,
    statusCode,
    code: error.code || 'INTERNAL_SERVER_ERROR',
    message: error.message,
    stack: statusCode >= 500 ? error.stack : undefined,
  };

  console.error(JSON.stringify(log));

  const response = {
    success: false,
    message: isOperational
      ? error.message
      : 'An unexpected error occurred',
    error: {
      code: isOperational
        ? error.code
        : 'INTERNAL_SERVER_ERROR',
      requestId: req.id || null,
    },
  };

  if (isOperational && error.details) {
    response.error.details = error.details;
  }

  return res.status(statusCode).json(response);
};

module.exports = errorHandler;
