const Transaction = require('../models/Transaction');

const buildTransactionQuery = (query = {}) => {
  const filter = { isDeleted: false };

  if (query.type) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = new RegExp(query.category, 'i');
  }

  if (query.search) {
    filter.$or = [
      { notes: new RegExp(query.search, 'i') },
      { category: new RegExp(query.search, 'i') }
    ];
  }

  if (query.startDate || query.endDate) {
    filter.date = {};

    if (query.startDate) {
      filter.date.$gte = new Date(query.startDate);
    }

    if (query.endDate) {
      filter.date.$lte = new Date(query.endDate);
    }
  }

  return filter;
};

const listTransactions = async ({ query = {}, page = 1, limit = 10 }) => {
  const filter = buildTransactionQuery(query);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .populate('createdBy', 'name email role')
      .populate('updatedBy', 'name email role')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(filter)
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
};

const getTransactionById = async (id) => {
  return Transaction.findOne({ _id: id, isDeleted: false })
    .populate('createdBy', 'name email role')
    .populate('updatedBy', 'name email role');
};

module.exports = {
  buildTransactionQuery,
  listTransactions,
  getTransactionById
};