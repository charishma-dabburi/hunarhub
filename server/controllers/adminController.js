const User = require('../models/User');
const Entrepreneur = require('../models/Entrepreneur');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { createNotification } = require('./notificationController');
const { sendEmail, templates } = require('../utils/mailer');

// @desc    List users with real search/filter/pagination
// @route   GET /api/admin/users?role=&search=&isApproved=&page=&limit=
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const { role, search, isApproved } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

    const query = {};
    if (role) query.role = role;
    if (isApproved === 'true') query.isApproved = true;
    if (isApproved === 'false') query.isApproved = false;
    if (search && search.trim()) {
      const re = new RegExp(search.trim(), 'i');
      query.$or = [{ fullName: re }, { email: re }, { phone: re }];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(query)
    ]);

    res.json({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk approve or reject entrepreneur accounts
// @route   PUT /api/admin/entrepreneurs/approval
// @body    { userIds: [...], approve: true|false }
// @access  Private/Admin
const bulkSetEntrepreneurApproval = async (req, res) => {
  try {
    const { userIds, approve } = req.body;
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'userIds must be a non-empty array' });
    }

    const result = await User.updateMany(
      { _id: { $in: userIds }, role: 'Entrepreneur' },
      { isApproved: !!approve }
    );

    // Notify each affected entrepreneur. Bounded by the admin's own
    // selection size, not by total platform data - not an N+1 concern.
    const affectedUsers = await User.find({ _id: { $in: userIds }, role: 'Entrepreneur' }).select('_id fullName email');
    await Promise.all(affectedUsers.map((u) => {
      const notifyPromise = createNotification(
        u._id,
        approve ? 'Account Approved' : 'Account Approval Update',
        approve
          ? 'Your entrepreneur account has been approved. You can now list products and appear in the directory.'
          : 'Your entrepreneur account approval was reset. Please contact support if you have questions.',
        'approval'
      ).catch((e) => console.error('Approval notification error:', e.message));

      const emailPromise = approve
        ? sendEmail({
            to: u.email,
            subject: 'Your HunarHub entrepreneur account is approved!',
            html: templates.entrepreneurApproved(u.fullName)
          }).catch(() => {})
        : Promise.resolve();

      return Promise.all([notifyPromise, emailPromise]);
    }));

    res.json({ matched: result.matchedCount, modified: result.modifiedCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk delete users (cascades: deletes the Entrepreneur profile
//          and their products too, so we don't leave orphaned data)
// @route   DELETE /api/admin/users
// @body    { userIds: [...] }
// @access  Private/Admin
const bulkDeleteUsers = async (req, res) => {
  try {
    const { userIds } = req.body;
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'userIds must be a non-empty array' });
    }
    if (userIds.map(String).includes(String(req.user._id))) {
      return res.status(400).json({ message: 'You cannot delete your own account from here.' });
    }

    const entrepreneurProfiles = await Entrepreneur.find({ user: { $in: userIds } }).select('_id');
    const entrepreneurIds = entrepreneurProfiles.map((e) => e._id);

    if (entrepreneurIds.length) {
      await Product.deleteMany({ entrepreneur: { $in: entrepreneurIds } });
      await Entrepreneur.deleteMany({ _id: { $in: entrepreneurIds } });
    }
    const result = await User.deleteMany({ _id: { $in: userIds } });

    res.json({ deleted: result.deletedCount, cascadedEntrepreneurProfiles: entrepreneurIds.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk delete products
// @route   DELETE /api/admin/products
// @body    { productIds: [...] }
// @access  Private/Admin
const bulkDeleteProducts = async (req, res) => {
  try {
    const { productIds } = req.body;
    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ message: 'productIds must be a non-empty array' });
    }
    const result = await Product.deleteMany({ _id: { $in: productIds } });
    res.json({ deleted: result.deletedCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    List all orders (for admin reports)
// @route   GET /api/admin/orders?status=&page=&limit=
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);

    const query = {};
    if (status) query.status = status;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('customer', 'fullName email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(query)
    ]);

    res.json({ orders, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllUsers, bulkSetEntrepreneurApproval, bulkDeleteUsers, bulkDeleteProducts, getAllOrders };
