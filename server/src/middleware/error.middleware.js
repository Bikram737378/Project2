import { logger } from '../utils/logger.js';

// Central error handler for Express
export const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Handle Joi validation errors
  if (err.isJoi) {
    status = 400;
    message = err.details?.[0]?.message || 'Validation error';
  }

  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0];
    message = `${field} already exists`;
  }

  // Handle MongoDB cast errors (invalid ObjectId, etc.)
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid ID format';
  }

  if (status >= 500) {
    logger.error('❌ Server error', { error: err, path: req.path, method: req.method });
  } else {
    logger.warn('⚠️ Client error', { error: err, path: req.path, method: req.method });
  }

  res.status(status).json({
    success: false,
    error: {
      message,
      status
    }
  });
};

