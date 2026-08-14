const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['Product', 'Entrepreneur'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' }, // review tied to a completed order
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Approved' }, // moderation-ready
  reported: { type: Boolean, default: false },
  reportReason: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
