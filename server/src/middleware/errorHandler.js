const ApiError = require('../utils/ApiError');

/**
 * Global error handling middleware
 * Must be the last middleware in the app
 */
const errorHandler = (err, req, res, next) => {
  // Default error values
  let status = err.status || 500;
  let message = err.message || 'Internal Server Error';

  // Log error (in production, use a proper logger)
  console.error(`[ERROR] ${status} - ${message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  // Handle MongoDB validation errors
  if (err.name === 'ValidationError') {
    status = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join(', ');
  }

  // Handle MongoDB cast errors
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid data format';
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    status = 400;
    const field = Object.keys(err.keyPattern)[0];
    message = `${field} already exists`;
  }

  // Handle API errors
  if (err instanceof ApiError) {
    status = err.status;
    message = err.message;
  }

  // Send error response
  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { error: err.stack }),
  });
};

module.exports = errorHandler;
