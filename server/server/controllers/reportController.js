const mongoose = require('mongoose');
const Report = require('../models/Report');
const Review = require('../models/Review');

// @desc    Report a product, review or entrepreneur
// @route   POST /api/reports
// @access  Private
const createReport = async (req, res) => {
  try {
    const { targetType, targetId, reason } = req.body;
    if (!['Product', 'Review', 'Entrepreneur'].includes(targetType)) {
      return res.status(400).json({ message: 'Invalid report target type' });
    }
    if (!mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ message: 'A valid target is required' });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: 'Please provide a reason' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetId,
      reason: reason.trim(),
    });

    if (targetType === 'Review') {
      await Review.updateOne({ _id: targetId }, { reported: true, reportReason: reason.trim() });
    }

    res.status(201).json({ message: 'Report submitted. Our team will review it.', _id: report._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReport };
