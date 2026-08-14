const mongoose = require('mongoose');
const User = require('../models/User');
const Entrepreneur = require('../models/Entrepreneur');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Report = require('../models/Report');
const { createNotification } = require('./notificationController');

const monthKey = (d) => {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
};

const recomputeReviewRating = async (targetType, targetId) => {
  const stats = await Review.aggregate([
    { $match: { targetType, targetId: new mongoose.Types.ObjectId(targetId), status: 'Approved' } },
    { $group: { _id: '$targetId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = stats.length ? Math.round(stats[0].avg * 10) / 10 : 0;
  const count = stats.length ? stats[0].count : 0;
  if (targetType === 'Product') await Product.updateOne({ _id: targetId }, { averageRating: avg, numOfReviews: count });
  else await Entrepreneur.updateOne({ _id: targetId }, { rating: avg, reviewsCount: count });
};

// @desc  Platform overview + analytics
// @route GET /api/admin/overview
const getOverview = async (req, res) => {
  try {
    const [totalUsers, totalEntrepreneurs, totalProducts, totalOrders, pendingApprovals] = await Promise.all([
      User.countDocuments(),
      Entrepreneur.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments({ role: 'Entrepreneur', isApproved: false }),
    ]);

    const delivered = await Order.find({ $or: [{ status: 'Delivered' }, { isDelivered: true }] }).select('totalPrice createdAt');
    const revenue = delivered.reduce((s, o) => s + (o.totalPrice || 0), 0);

    // Monthly series (last 6 months) for revenue + registrations.
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: monthKey(d), label: d.toLocaleString('en-IN', { month: 'short' }) });
    }
    const revByMonth = {}; delivered.forEach((o) => { const k = monthKey(o.createdAt); revByMonth[k] = (revByMonth[k] || 0) + (o.totalPrice || 0); });
    const users = await User.find().select('createdAt');
    const regByMonth = {}; users.forEach((u) => { const k = monthKey(u.createdAt); regByMonth[k] = (regByMonth[k] || 0) + 1; });
    const growth = months.map((m) => ({ month: m.label, revenue: revByMonth[m.key] || 0, registrations: regByMonth[m.key] || 0 }));

    // Recent activity
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).populate('customer', 'fullName');
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('fullName role createdAt');
    const activity = [
      ...recentOrders.map((o) => ({ type: 'order', text: `Order by ${o.customer?.fullName || 'customer'} — ${o.status}`, amount: o.totalPrice, at: o.createdAt })),
      ...recentUsers.map((u) => ({ type: 'user', text: `${u.role} joined: ${u.fullName}`, at: u.createdAt })),
    ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8);

    res.json({ totalUsers, totalEntrepreneurs, totalProducts, totalOrders, revenue, pendingApprovals, growth, activity });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---- Users ----
const getUsers = async (req, res) => {
  try {
    const filter = req.query.role ? { role: req.query.role } : {};
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const toggleSuspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'Admin') return res.status(400).json({ message: 'Cannot suspend an admin account' });
    user.isSuspended = !user.isSuspended;
    await user.save();
    res.json({ _id: user._id, isSuspended: user.isSuspended });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'Admin') return res.status(400).json({ message: 'Cannot delete an admin account' });
    await Entrepreneur.deleteMany({ user: user._id });
    await user.deleteOne();
    res.json({ message: 'User removed', _id: req.params.id });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// ---- Entrepreneurs ----
const getAdminEntrepreneurs = async (req, res) => {
  try {
    const profiles = await Entrepreneur.find().populate('user', 'fullName email phone isApproved isSuspended role').sort({ createdAt: -1 });
    res.json(profiles);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const approveEntrepreneur = async (req, res) => {
  try {
    const profile = await Entrepreneur.findById(req.params.id).populate('user');
    if (!profile) return res.status(404).json({ message: 'Entrepreneur not found' });
    if (profile.user) {
      profile.user.isApproved = true;
      await profile.user.save();
      await createNotification(profile.user._id, 'You are verified! 🎉', `Your business "${profile.businessName}" has been verified by HunarHub.`, 'system');
    }
    res.json({ _id: profile._id, isApproved: true });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// ---- Reviews ----
const getAdminReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.reported === 'true') filter.reported = true;
    if (req.query.status) filter.status = req.query.status;
    const reviews = await Review.find(filter).populate('user', 'fullName email').sort({ createdAt: -1 }).limit(200);
    res.json(reviews);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const setReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Approved', 'Rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    review.status = status;
    if (status !== 'Rejected') review.reported = false;
    await review.save();
    await recomputeReviewRating(review.targetType, review.targetId);
    res.json(review);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    const { targetType, targetId } = review;
    await review.deleteOne();
    await recomputeReviewRating(targetType, targetId);
    res.json({ message: 'Review removed', _id: req.params.id });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// ---- Reports ----
const getReports = async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const reports = await Report.find(filter).populate('reporter', 'fullName email').sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const resolveReport = async (req, res) => {
  try {
    const { status, resolutionNote } = req.body;
    if (!['Resolved', 'Dismissed'].includes(status)) return res.status(400).json({ message: 'Status must be Resolved or Dismissed' });
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    report.status = status;
    report.resolutionNote = resolutionNote || '';
    await report.save();
    res.json(report);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = {
  getOverview,
  getUsers, toggleSuspendUser, deleteUser,
  getAdminEntrepreneurs, approveEntrepreneur,
  getAdminReviews, setReviewStatus, deleteReview,
  getReports, resolveReport,
};
