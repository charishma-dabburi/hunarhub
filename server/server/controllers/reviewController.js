const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Entrepreneur = require('../models/Entrepreneur');
const Order = require('../models/Order');
const ServiceRequest = require('../models/ServiceRequest');
const { createNotification } = require('./notificationController');

// Determine whether a user is eligible to review a target, and (for products)
// which delivered order backs the review. Reviews are only allowed after a
// completed purchase / service — the "review after completed orders" rule.
const findEligibility = async (userId, targetType, targetId) => {
  if (targetType === 'Product') {
    const order = await Order.findOne({
      customer: userId,
      'orderItems.product': targetId,
      $or: [{ isDelivered: true }, { status: 'Delivered' }],
    });
    return { eligible: !!order, order: order?._id || null };
  }

  if (targetType === 'Entrepreneur') {
    const completedService = await ServiceRequest.findOne({
      customer: userId,
      entrepreneur: targetId,
      status: 'Completed',
    });
    if (completedService) return { eligible: true, order: null };

    // Or a delivered order that contains one of this entrepreneur's products.
    const productIds = await Product.find({ entrepreneur: targetId }).distinct('_id');
    if (productIds.length) {
      const order = await Order.findOne({
        customer: userId,
        'orderItems.product': { $in: productIds },
        $or: [{ isDelivered: true }, { status: 'Delivered' }],
      });
      return { eligible: !!order, order: order?._id || null };
    }
    return { eligible: false, order: null };
  }

  return { eligible: false, order: null };
};

// Recalculate and persist aggregate rating for the reviewed target.
const recomputeRating = async (targetType, targetId) => {
  const stats = await Review.aggregate([
    { $match: { targetType, targetId: new mongoose.Types.ObjectId(targetId), status: 'Approved' } },
    { $group: { _id: '$targetId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = stats.length ? Math.round(stats[0].avg * 10) / 10 : 0;
  const count = stats.length ? stats[0].count : 0;

  if (targetType === 'Product') {
    await Product.updateOne({ _id: targetId }, { averageRating: avg || 0, numOfReviews: count });
  } else if (targetType === 'Entrepreneur') {
    await Entrepreneur.updateOne({ _id: targetId }, { rating: avg || 0, reviewsCount: count });
  }
};

// @desc    Check whether the logged-in user may review a target
// @route   GET /api/reviews/can/:targetType/:targetId
// @access  Private
const canReview = async (req, res) => {
  try {
    const { targetType, targetId } = req.params;
    if (!['Product', 'Entrepreneur'].includes(targetType) || !mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ eligible: false, message: 'Invalid review target' });
    }
    const already = await Review.findOne({ user: req.user._id, targetType, targetId });
    if (already) return res.json({ eligible: false, reason: 'already-reviewed' });

    const { eligible } = await findEligibility(req.user._id, targetType, targetId);
    res.json({ eligible, reason: eligible ? null : 'no-completed-order' });
  } catch (error) {
    res.status(500).json({ eligible: false, message: error.message });
  }
};

// @desc    Create new review (only after a completed order/service)
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const { targetType, targetId, rating, comment } = req.body;

    if (!['Product', 'Entrepreneur'].includes(targetType)) {
      return res.status(400).json({ message: 'targetType must be Product or Entrepreneur' });
    }
    if (!mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ message: 'A valid review target is required' });
    }
    if (!rating || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'A review comment is required' });
    }

    const alreadyReviewed = await Review.findOne({ user: req.user._id, targetType, targetId });
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this' });
    }

    const { eligible, order } = await findEligibility(req.user._id, targetType, targetId);
    if (!eligible) {
      return res.status(403).json({ message: 'You can only review after a completed order or service' });
    }

    const review = await Review.create({
      user: req.user._id,
      targetType,
      targetId,
      rating: Number(rating),
      comment: comment.trim(),
      order,
      status: 'Approved',
    });

    await recomputeRating(targetType, targetId);

    // Notify the owner that they received a review.
    let ownerUserId = null;
    if (targetType === 'Product') {
      const product = await Product.findById(targetId).select('entrepreneur');
      if (product) { const ent = await Entrepreneur.findById(product.entrepreneur).select('user'); ownerUserId = ent?.user; }
    } else {
      const ent = await Entrepreneur.findById(targetId).select('user');
      ownerUserId = ent?.user;
    }
    if (ownerUserId) await createNotification(ownerUserId, 'New review received', `You received a ${rating}-star review.`, 'message');

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get approved reviews for a target
// @route   GET /api/reviews/:targetId
// @access  Public
const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ targetId: req.params.targetId, status: 'Approved' })
      .populate('user', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReview, getReviews, canReview };
