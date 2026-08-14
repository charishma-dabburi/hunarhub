const express = require('express');
const router = express.Router();
const { getEntrepreneurDashboard, getAdminDashboard } = require('../controllers/dashboardController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/entrepreneur', protect, authorizeRoles('Entrepreneur'), getEntrepreneurDashboard);
router.get('/admin', protect, authorizeRoles('Admin'), getAdminDashboard);

module.exports = router;
