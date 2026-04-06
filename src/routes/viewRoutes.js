const express = require('express');

const viewController = require('../controllers/viewController');

const router = express.Router();

router.get('/', viewController.renderHome);
router.get('/login', viewController.renderLogin);
router.get('/dashboard', viewController.renderDashboard);
router.get('/transactions', viewController.renderTransactions);
router.get('/users', viewController.renderUsers);

module.exports = router;