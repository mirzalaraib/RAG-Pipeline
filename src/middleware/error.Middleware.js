// 404 handler for undefined routes
const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.status = 404;
    next(error);
};

// Global error handler
const errorHandler = (err, req, res, next) => {
    const statusCode = err.status || 500;
    
    // Log errors in development
    if (process.env.NODE_ENV === 'development') {
        console.error(err.stack);
    }
    
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
        // Only include stack trace in development
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = { notFound, errorHandler };