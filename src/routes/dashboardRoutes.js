const express = require('express');

const dashboardController = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/summary', protect, authorize('viewer', 'analyst', 'admin'), dashboardController.getSummary);

module.exports = router;