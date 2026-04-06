const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const transactionService = require('../services/transactionService');

const createTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.create({
    amount: req.body.amount,
    type: req.body.type,
    category: req.body.category,
    date: req.body.date,
    notes: req.body.notes,
    createdBy: req.user._id,
    updatedBy: req.user._id
  });

  res.status(201).json({
    success: true,
    transaction
  });
});

const getTransactions = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const result = await transactionService.listTransactions({
    query: req.query,
    page,
    limit
  });

  res.status(200).json({
    success: true,
    count: result.items.length,
    pagination: result.pagination,
    transactions: result.items
  });
});

const getTransactionById = asyncHandler(async (req, res) => {
  const transaction = await transactionService.getTransactionById(req.params.id);

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  res.status(200).json({
    success: true,
    transaction
  });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const payload = {
    updatedBy: req.user._id
  };

  ['amount', 'type', 'category', 'date', 'notes'].forEach((field) => {
    if (req.body[field] !== undefined) {
      payload[field] = req.body[field];
    }
  });

  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    payload,
    {
      new: true,
      runValidators: true
    }
  );

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  res.status(200).json({
    success: true,
    transaction
  });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    {
      isDeleted: true,
      deletedAt: new Date(),
      updatedBy: req.user._id
    },
    { new: true }
  );

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Transaction deleted successfully'
  });
});

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction
};