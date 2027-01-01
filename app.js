
'use strict';

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const httpLogger = require('./middleware/httpLogger.js');
const { connectDB } = require('./config/connectDB.js');

const apiRoutes = require('./routes');
const notFound = require('./middleware/notFound.js');
// const errorHandler = require('./middleware/errorHandler.js');

const asyncHandler = require('./middleware/asyncHandler.js');
const AppError = require('./utils/AppError.js');

const app = express();

// 1. Security headers
app.use(helmet());

// 2. Request logging
app.use(morgan('dev'));
app.use(httpLogger);

// 3. CORS configuration
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    process.env.ADMIN_FRONTEND_URL || 'http://localhost:5174'
];

app.use(cors({
    origin: (origin, callback) => {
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

// 5. Static files

app.use('/', express.static(
    path.join(__dirname, './public')
))
app.use('/assets', express.static(
    path.join(__dirname, './public/assets')
));

app.use('/images', express.static(
    path.join(__dirname, './public/images')
));

// User/product uploads
app.use('/uploads', express.static(
    path.join(__dirname, './public/upload')
));
// 6. Health check
app.get('/', (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'E-commerce API is running',
        requestId: req.id
    });
});

// 7. API routes
app.use('/api', apiRoutes);

// 8. Error testing routes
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

// 9. Favicon
app.get('/favicon.ico', (req, res) => {
    res.status(204).end();
});

// 10. Unknown routes
app.use(notFound);

// 11. Global error handler (must be last)
// app.use(errorHandler);

// Database initialization
const initializeApp = async () => {
    await connectDB();
};

module.exports = {
    app,
    initializeApp
};
