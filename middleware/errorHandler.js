'use strict';

const logger = require('../config/logger.js');

const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    const requestLogger = req.log || logger;

    if (statusCode >= 500) {
        requestLogger.error({
            err,
            requestId: req.id,
            method: req.method,
            url: req.originalUrl
        }, 'Internal server error');
    } else {
        requestLogger.warn({
            requestId: req.id,
            method: req.method,
            url: req.originalUrl,
            statusCode,
            errorCode: err.errorCode
        }, 'Request failed');
    }

    if (res.headersSent) {
        return next(err);
    }

    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? 'Internal server error'
            : err.message,
        requestId: req.id,
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack
        })
    });
};

module.exports = errorHandler;


