
'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan')
// const logger = require('./config/logger.js')
// const httpLogger = require("./middleware/httpLogger.js")
const httpLogger = require("./middleware/httpLogger.js");
const { connectDB } = require('./config/connectDB.js');

// Routes
const authRoutes = require('./routes/authRoutes.js');
const customerRoutes = require('./routes/customerRoutes.js');
const productRoutes = require('./routes/productRoutes.js');
const categoryRoutes = require('./routes/categoryRoutes.js');
const orderRoutes = require('./routes/orderRoutes.js');
const orderItemRoutes = require('./routes/orderItemRoutes.js');
const cartRoutes = require('./routes/cartRoutes.js');
const cartItemRoutes = require('./routes/cartItemRoutes.js');
const inventoryRoutes = require('./routes/inventoryRoutes.js');
const customerAddressRoutes = require('./routes/customerAddressRoutes.js');
const couponRoutes = require('./routes/couponRoutes.js');
const adminRoutes = require('./routes/adminRoutes.js');
const adminCategoriesRoutes = require('./routes/admin/categoriesRoutes.js')

// Middleware
const notFound = require('./middleware/notFound.js');
// const errorHandler = require('./middleware/errorHandler.js');
const asyncHandler = require('./middleware/asyncHandler.js');

// Utilities
const AppError = require('./utils/AppError.js');

const app = express();

app.use(httpLogger)

// 1. Request identification

// 2. Security headers
app.use(helmet());
app.use(morgan('dev'))

// 3. CORS configuration
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    process.env.ADMIN_FRONTEND_URL || 'http://localhost:5174'
];


app.use(cors({
    origin: (origin, callback) => {
        // Allow requests without an Origin header
        // (health checks, server-to-server requests, etc.)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new AppError('Origin not allowed by CORS', 403, 'CORS_ERROR')
        );
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 86400
}));

// 4. Request body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({
    extended: true,
    limit: '1mb'
}));

// 5. Health check
app.get('/', (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'E-commerce API is running',
        requestId: req.id
    });
});

// 6. API routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/order-items', orderItemRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/cart/items', cartItemRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/customer-addresses', customerAddressRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/categories', adminCategoriesRoutes);

// 7. Error testing routes 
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


app.get('/favicon.ico', (req, res) => {
    res.status(204).end();
});
// 8. Unknown routes
app.use(notFound);

// 9. Global error handler - MUST BE LAST
// app.use(errorHandler);

// Database initialization
const initializeApp = async () => {
    await connectDB();
};

module.exports = {
    app,
    initializeApp
};
