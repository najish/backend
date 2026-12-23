
'use strict';

const authService = require('../services/authService.js');

// POST /api/auth/signup
const signup = async (req, res) => {
  const { fullName, email, password } = req.body;

  const result = await authService.signup({
    fullName,
    email,
    password,
  });

  return res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: result,
  });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login({
    email,
    password,
  });

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
};

module.exports = {
  signup,
  login,
};
