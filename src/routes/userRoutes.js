const express = require('express');
const { body, param } = require('express-validator');

const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/', userController.getUsers);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
    body('email').isEmail().withMessage('A valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
    body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
    validateRequest
  ],
  userController.createUser
);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid user id'), validateRequest],
  userController.getUserById
);

router.patch(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid user id'),
    body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
    body('email').optional().isEmail().withMessage('A valid email is required'),
    body('password').optional().isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
    body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
    validateRequest
  ],
  userController.updateUser
);

router.patch(
  '/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid user id'),
    body('status').isIn(['active', 'inactive']).withMessage('Invalid status'),
    validateRequest
  ],
  userController.updateUserStatus
);

module.exports = router;