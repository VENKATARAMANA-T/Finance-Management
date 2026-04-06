const Transaction = require('../models/Transaction');

const buildDateRange = (query = {}) => {
  const range = { isDeleted: false };

  if (query.startDate || query.endDate) {
    range.date = {};

    if (query.startDate) {
      range.date.$gte = new Date(query.startDate);
    }

    if (query.endDate) {
      range.date.$lte = new Date(query.endDate);
    }
  }

  return range;
};

const getDashboardSummary = async (query = {}) => {
  const match = buildDateRange(query);

  const [totals, categoryTotals, monthlyTrends, recentActivity] = await Promise.all([
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          totalExpenses: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          },
          transactionCount: { $sum: 1 }
        }
      },
      {
        $addFields: {
          netBalance: { $subtract: ['$totalIncome', '$totalExpenses'] }
        }
      },
      {
        $project: {
          _id: 0,
          totalIncome: 1,
          totalExpenses: 1,
          transactionCount: 1,
          netBalance: 1
        }
      }
    ]),
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            category: '$category',
            type: '$type'
          },
          amount: { $sum: '$amount' }
        }
      },
      {
        $group: {
          _id: '$_id.category',
          breakdown: {
            $push: {
              type: '$_id.type',
              amount: '$amount'
            }
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1,
          breakdown: 1
        }
      },
      { $sort: { total: -1 } }
    ]),
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          income: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          }
        }
      },
      {
        $sort: {
          _id: 1
        }
      },
      {
        $project: {
          _id: 0,
          period: '$_id',
          income: 1,
          expense: 1,
          net: { $subtract: ['$income', '$expense'] }
        }
      }
    ]),
    Transaction.find(match)
      .populate('createdBy', 'name email role')
      .sort({ date: -1, createdAt: -1 })
      .limit(5)
  ]);

  return {
    totals: totals[0] || {
      totalIncome: 0,
      totalExpenses: 0,
      netBalance: 0,
      transactionCount: 0
    },
    categoryTotals,
    monthlyTrends,
    recentActivity
  };
};

module.exports = {
  getDashboardSummary
};