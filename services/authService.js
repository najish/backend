
'use strict';

const bcrypt = require('bcryptjs')

const { Customer } = require('../models/index.js');
const AppError = require('../utils/AppError.js');
const { generateAccessToken } = require('../utils/tokenService.js');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 12);

// SIGNUP
const signup = async ({ fullName, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingCustomer = await Customer.findOne({
    where: { email: normalizedEmail },
  });

  if (existingCustomer) {
    throw new AppError(
      'An account with this email already exists',
      409,
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const customer = await Customer.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
  });

  const accessToken = generateAccessToken(customer);

  return {
    customer: {
      id: customer.id,
      fullName: customer.fullName,
      email: customer.email,
    },
    accessToken,
  };
};

// LOGIN
const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const customer = await Customer.findOne({
    where: { email: normalizedEmail },
  });

  if (!customer) {
    throw new AppError(
      'Invalid email or password',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const passwordMatches = await bcrypt.compare(
    password,
    customer.passwordHash
  );

  if (!passwordMatches) {
    throw new AppError(
      'Invalid email or password',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const accessToken = generateAccessToken(customer);

  return {
    customer: {
      id: customer.id,
      fullName: customer.fullName,
      email: customer.email,
    },
    accessToken,
  };
};

module.exports = {
  signup,
  login,
};
