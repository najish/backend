
'use strict';

const express = require('express');

const { connectDB } = require('./config/connectDB.js');
const authRoutes = require('./routes/authRoutes.js');
const customerRoutes = require('./routes/customerRoutes.js');

const requestId = require('./middleware/requestId.js');
const notFound = require('./middleware/notFound.js');
const errorHandler = require('./middleware/errorHandler.js');

const AppError = require('./utils/AppError.js');
const asyncHandler = require('./middleware/asyncHandler.js');


const productRoutes = require('./routes/productRoutes.js');
const categoryRoutes = require('./routes/categoryRoutes.js');


const orderRoutes = require('./routes/orderRoutes.js');
const orderItemRoutes = require('./routes/orderItemRoutes.js');

const cartRoutes = require('./routes/cartRoutes.js');
const cartItemRoutes = require('./routes/cartItemRoutes.js');

const inventoryRoutes = require('./routes/inventoryRoutes.js');
const customerAddressRoutes = require('./routes/customerAddressRoutes.js');
const couponRoutes = require('./routes/couponRoutes');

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
app.use('/api/auth', authRoutes)
app.use('/api/customers', customerRoutes);

app.use('/api/categories', categoryRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes);
app.use('/api/order-items', orderItemRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/cart/items', cartItemRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/customer-addresses', customerAddressRoutes);
app.use('/api/coupons', couponRoutes);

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
