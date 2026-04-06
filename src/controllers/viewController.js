const asyncHandler = require('../utils/asyncHandler');
const dashboardService = require('../services/dashboardService');
const transactionService = require('../services/transactionService');
const User = require('../models/User');

const renderHome = (req, res) => {
  res.render('home', {
    title: 'Finance Dashboard Backend',
    activePage: 'home'
  });
};

const renderLogin = (req, res) => {
  res.render('login', {
    title: 'Login',
    activePage: 'login',
    apiBaseUrl: '/api/v1/auth/login'
  });
};

const renderDashboard = asyncHandler(async (req, res) => {
  const [summary, transactions, users] = await Promise.all([
    dashboardService.getDashboardSummary(req.query),
    transactionService.listTransactions({
      query: req.query,
      page: 1,
      limit: 5
    }),
    User.countDocuments()
  ]);

  res.render('dashboard', {
    title: 'Dashboard',
    activePage: 'dashboard',
    summary,
    transactions: transactions.items,
    userCount: users,
    currentFilters: req.query
  });
});

const renderTransactions = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const result = await transactionService.listTransactions({
    query: req.query,
    page,
    limit
  });

  res.render('transactions', {
    title: 'Transactions',
    activePage: 'transactions',
    transactions: result.items,
    pagination: result.pagination,
    currentFilters: req.query
  });
});

const renderUsers = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter)
  ]);

  res.render('users', {
    title: 'Users',
    activePage: 'users',
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    },
    currentFilters: req.query
  });
});

module.exports = {
  renderHome,
  renderLogin,
  renderDashboard,
  renderTransactions,
  renderUsers
};