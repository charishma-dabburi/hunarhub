const mongoose = require('mongoose');
const ServiceRequest = require('../models/ServiceRequest');
const Entrepreneur = require('../models/Entrepreneur');
const { createNotification } = require('./notificationController');

const VALID_STATUSES = ['Pending', 'Accepted', 'Completed', 'Rejected'];

// @desc    Create new service request
// @route   POST /api/services
// @access  Private/Customer
const createServiceRequest = async (req, res) => {
  try {
    const { entrepreneurId, details, preferredDate } = req.body;

    if (!entrepreneurId || !mongoose.isValidObjectId(entrepreneurId)) {
      return res.status(400).json({ message: 'A valid entrepreneur is required' });
    }
    if (!details || !details.trim()) {
      return res.status(400).json({ message: 'Service details are required' });
    }
    if (!preferredDate || isNaN(new Date(preferredDate).getTime())) {
      return res.status(400).json({ message: 'A valid preferred date is required' });
    }

    const entrepreneur = await Entrepreneur.findById(entrepreneurId);
    if (!entrepreneur) {
      return res.status(404).json({ message: 'Entrepreneur not found' });
    }

    const request = new ServiceRequest({
      customer: req.user._id,
      entrepreneur: entrepreneurId,
      details: details.trim(),
      preferredDate,
      status: 'Pending',
    });

    const createdRequest = await request.save();
    if (entrepreneur.user) {
      await createNotification(entrepreneur.user, 'New booking request', 'A customer has requested one of your services.', 'service');
    }
    res.status(201).json(createdRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user's service requests (Customer or Entrepreneur)
// @route   GET /api/services
// @access  Private
const getMyServiceRequests = async (req, res) => {
  try {
    let requests;
    if (req.user.role === 'Entrepreneur' || req.user.role === 'Admin') {
      const entProfile = await Entrepreneur.findOne({ user: req.user._id });
      if (entProfile) {
        requests = await ServiceRequest.find({ entrepreneur: entProfile._id })
          .populate('customer', 'fullName email phone')
          .populate('entrepreneur', 'businessName')
          .sort({ createdAt: -1 })
          .lean();
      } else {
        requests = await ServiceRequest.find()
          .populate('customer', 'fullName email phone')
          .populate('entrepreneur', 'businessName')
          .sort({ createdAt: -1 })
          .lean();
      }
      res.json(requests || []);
    } else {
      requests = await ServiceRequest.find({ customer: req.user._id })
        .populate('entrepreneur', 'businessName location')
        .sort({ createdAt: -1 })
        .lean();
      res.json(requests || []);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update service request status
// @route   PUT /api/services/:id/status
// @access  Private/Entrepreneur|Admin (owner only)
const updateServiceStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const request = await ServiceRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Only the entrepreneur who owns the request (or an admin) may update it.
    if (req.user.role !== 'Admin') {
      const profile = await Entrepreneur.findOne({ user: req.user._id });
      if (!profile || request.entrepreneur.toString() !== profile._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this request' });
      }
    }

    request.status = status;
    const updatedRequest = await request.save();
    const msg = status === 'Accepted' ? 'Your booking has been confirmed.' : status === 'Completed' ? 'Your service has been marked complete.' : status === 'Rejected' ? 'Your booking request was declined.' : `Your booking is now ${status}.`;
    await createNotification(request.customer, `Booking ${status.toLowerCase()}`, msg, 'service');
    res.json(updatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createServiceRequest, getMyServiceRequests, updateServiceStatus };
