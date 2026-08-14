const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['order', 'service', 'system', 'message', 'review', 'approval'],
    default: 'system'
  },
  read: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Supports fetching a user's notifications sorted by recency, and the
// unread-only bulk update in markAllAsRead, without a collection scan.
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
