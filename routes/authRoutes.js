
'use strict';

const express = require('express');

const authController = require('../controllers/authController.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const AppError = require('../utils/AppError.js');

const router = express.Router();

const validateSignup = (req, res, next) => {
  const { fullName, email, password } = req.body || {};

  if (
    typeof fullName !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return next(
      new AppError(
        'fullName, email and password are required',
        400,
        'INVALID_SIGNUP_INPUT'
      )
    );
  }

  if (fullName.trim().length < 2 || fullName.trim().length > 150) {
    return next(
      new AppError(
        'Full name must be between 2 and 150 characters',
        400,
        'INVALID_FULL_NAME'
      )
    );
  }

  if (
    email.length > 150 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return next(
      new AppError('Please provide a valid email', 400, 'INVALID_EMAIL')
    );
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return next(
      new AppError(
        'Password must be at least 8 characters and no more than 72 UTF-8 bytes',
        400,
        'INVALID_PASSWORD'
      )
    );
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    return next(
      new AppError(
        'Email and password are required',
        400,
        'INVALID_LOGIN_INPUT'
      )
    );
  }

  next();
};

router.post(
  '/signup',
  validateSignup,
  asyncHandler(authController.signup)
);

router.post(
  '/login',
  validateLogin,
  asyncHandler(authController.login)
);

module.exports = router;
