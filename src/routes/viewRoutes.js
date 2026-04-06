const express = require('express');

const viewController = require('../controllers/viewController');
const { isViewAuthenticated, isViewGuest } = require('../middleware/auth');

const router = express.Router();

router.get('/', isViewGuest, viewController.renderLogin);
router.get('/login', isViewGuest, viewController.renderLogin);

router.use(isViewAuthenticated);
router.get('/dashboard', viewController.renderDashboard);
router.get('/transactions', viewController.renderTransactions);
router.get('/users', viewController.renderUsers);

module.exports = router;