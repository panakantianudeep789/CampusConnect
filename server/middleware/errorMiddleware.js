const fs = require('fs');
const path = require('path');

/**
 * Global Error Handling Middleware
 * Catches errors passed via next(err), logs them to logs/error.log,
 * and returns a consistent JSON error response.
 */
const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    // Log error details asynchronously to logs/error.log
    const logDir = path.join(__dirname, '..', 'logs');
    const logFile = path.join(logDir, 'error.log');
    const logEntry = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${statusCode} - ${message}\n`;

    fs.mkdir(logDir, { recursive: true }, (dirErr) => {
        if (!dirErr) {
            fs.appendFile(logFile, logEntry, (writeErr) => {
                if (writeErr) console.error('Failed to write to error.log:', writeErr.message);
            });
        }
    });

    // Handle Mongoose duplicate key error (code 11000)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || 'field';
        return res.status(400).json({
            success: false,
            message: `Duplicate value for ${field}. Please use another value.`
        });
    }

    // Handle Mongoose validation error
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((val) => val.message);
        return res.status(400).json({
            success: false,
            message: messages.join(', ')
        });
    }

    // Handle invalid Mongoose ObjectId
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: `Invalid ${err.path}: ${err.value}`
        });
    }

    res.status(statusCode).json({
        success: false,
        message,
        // Only expose stack trace in development mode
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = errorHandler;
