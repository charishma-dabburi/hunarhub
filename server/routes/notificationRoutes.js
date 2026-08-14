const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { verifyToken } = require('../middleware/authMiddleware');

router.route('/')
  .get(verifyToken, getNotifications);

router.route('/read-all')
  .put(verifyToken, markAllAsRead);

router.route('/:id/read')
  .put(verifyToken, markAsRead);

module.exports = router;
