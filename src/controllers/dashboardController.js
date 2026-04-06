const asyncHandler = require('../utils/asyncHandler');
const dashboardService = require('../services/dashboardService');

const getSummary = asyncHandler(async (req, res) => {
  const summary = await dashboardService.getDashboardSummary(req.query);

  res.status(200).json({
    success: true,
    summary
  });
});

module.exports = {
  getSummary
};