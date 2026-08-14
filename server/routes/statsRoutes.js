const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/statsController');

// @desc    Get platform-wide statistics for the homepage
// @route   GET /api/stats
// @access  Public
router.get('/', getStats);

module.exports = router;
