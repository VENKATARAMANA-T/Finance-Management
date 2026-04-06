const mongoose = require('mongoose');

const sendErrorDevelopment = (err, res) => {
  res.status(err.statusCode || 500).json({
    success: false,
    status: err.status || 'error',
    message: err.message,
    error: err,
    stack: err.stack
  });
};

const sendErrorProduction = (err, res) => {
  if (err.isOperational) {
    return res.status(err.statusCode || 500).json({
      success: false,
      status: err.status || 'error',
      message: err.message
    });
  }

  return res.status(500).json({
    success: false,
    status: 'error',
    message: 'Something went wrong'
  });
};

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = {
      message: `${field} already exists`,
      statusCode: 400,
      isOperational: true
    };
  }

  if (err instanceof mongoose.Error.CastError) {
    error = {
      message: `Invalid ${err.path}: ${err.value}`,
      statusCode: 400,
      isOperational: true
    };
  }

  if (err instanceof mongoose.Error.ValidationError) {
    error = {
      message: Object.values(err.errors)
        .map((validationError) => validationError.message)
        .join(', '),
      statusCode: 400,
      isOperational: true
    };
  }

  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Invalid token',
      statusCode: 401,
      isOperational: true
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      message: 'Token expired',
      statusCode: 401,
      isOperational: true
    };
  }

  if (process.env.NODE_ENV === 'development') {
    return sendErrorDevelopment(error, res);
  }

  return sendErrorProduction(error, res);
};

module.exports = errorHandler;