const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return next(new AppError('You are not logged in. Please log in to get access.', 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await User.findById(decoded.id).select('-password');

  if (!user) {
    throw new AppError('The user belonging to this token no longer exists', 401);
  }

  if (user.status !== 'active') {
    throw new AppError('Your account is inactive', 403);
  }

  req.user = user;
  next();
});

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action', 403));
  }

  return next();
};

const isViewAuthenticated = asyncHandler(async (req, res, next) => {
  if (req.cookies.jwt && req.cookies.jwt !== 'loggedout') {
    try {
      const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.status === 'active') {
        req.user = user;
        res.locals.user = user;
        return next();
      }
    } catch (err) {
      return res.redirect('/login');
    }
  }
  res.redirect('/login');
});

const isViewGuest = asyncHandler(async (req, res, next) => {
  if (req.cookies.jwt && req.cookies.jwt !== 'loggedout') {
    try {
      const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET);
      if (decoded) {
        return res.redirect('/dashboard');
      }
    } catch (err) {
      return next();
    }
  }
  next();
});

module.exports = {
  protect,
  authorize,
  isViewAuthenticated,
  isViewGuest
};