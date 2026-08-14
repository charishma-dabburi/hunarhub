const express = require('express');
const router = express.Router();
const { createServiceRequest, getMyServiceRequests, updateServiceStatus } = require('../controllers/serviceController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorizeRoles('Customer'), createServiceRequest)
  .get(protect, getMyServiceRequests);

router.route('/:id/status')
  .put(protect, authorizeRoles('Entrepreneur', 'Admin'), updateServiceStatus);

module.exports = router;
