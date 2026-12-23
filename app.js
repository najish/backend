
'use strict';

const express = require('express');

const { connectDB } = require('./config/connectDB.js');
const customerRoutes = require('./routes/customerRoutes.js');

const requestId = require('./middleware/requestId.js');
const notFound = require('./middleware/notFound.js');
const errorHandler = require('./middleware/errorHandler.js');

const AppError = require('./utils/AppError.js');
const asyncHandler = require('./middleware/asyncHandler.js');

const app = express();

// 1. Request identification
app.use(requestId);

// 2. Request body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 3. Health check
app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'E-commerce API is running',
    requestId: req.id,
  });
});

// 4. API routes
app.use('/api/customers', customerRoutes);

app.get('/test-error/404', asyncHandler(async (req, res) => {
  throw new AppError(
    'Test customer not found',
    404,
    'CUSTOMER_NOT_FOUND'
  );
}));

app.get('/test-error/500', asyncHandler(async (req, res) => {
  throw new Error('Simulated internal error');
}));

app.get('/test-error/async', asyncHandler(async (req, res) => {
  await Promise.reject(new Error('Simulated async error'));
}));

// 5. Unknown routes
app.use(notFound);

// 6. Global error handler - MUST BE LAST
app.use(errorHandler);

const initializeApp = async () => {
  await connectDB();
};

module.exports = {
  app,
  initializeApp,
};
