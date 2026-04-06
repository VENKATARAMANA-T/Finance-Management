const express = require('express');
const { body, param } = require('express-validator');

const transactionController = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(protect);

router.get('/', authorize('viewer', 'analyst', 'admin'), transactionController.getTransactions);

router.post(
  '/',
  authorize('admin'),
  [
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be a zero or positive number'),
    body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('date').optional().isISO8601().toDate().withMessage('Date must be valid'),
    body('notes').optional().isString().withMessage('Notes must be text'),
    validateRequest
  ],
  transactionController.createTransaction
);

router.get(
  '/:id',
  authorize('viewer', 'analyst', 'admin'),
  [param('id').isMongoId().withMessage('Invalid transaction id'), validateRequest],
  transactionController.getTransactionById
);

router.patch(
  '/:id',
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid transaction id'),
    body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a zero or positive number'),
    body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
    body('category').optional().trim().notEmpty().withMessage('Category is required'),
    body('date').optional().isISO8601().toDate().withMessage('Date must be valid'),
    body('notes').optional().isString().withMessage('Notes must be text'),
    validateRequest
  ],
  transactionController.updateTransaction
);

router.delete(
  '/:id',
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid transaction id'), validateRequest],
  transactionController.deleteTransaction
);

module.exports = router;