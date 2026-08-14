const ServiceRequest = require('../models/ServiceRequest');

// @desc    Create new service request
// @route   POST /api/services
// @access  Private/Customer
const createServiceRequest = async (req, res) => {
  try {
    const { entrepreneurId, details, preferredDate } = req.body;

    const request = new ServiceRequest({
      customer: req.user._id,
      entrepreneur: entrepreneurId,
      details,
      preferredDate,
      status: 'Pending'
    });

    const createdRequest = await request.save();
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
    const Entrepreneur = require('../models/Entrepreneur');
    let requests;
    if (req.user.role === 'Entrepreneur' || req.user.role === 'Admin') {
      const entProfile = await Entrepreneur.findOne({ user: req.user._id });
      if (entProfile) {
        requests = await ServiceRequest.find({ entrepreneur: entProfile._id }).populate('customer', 'fullName email phone').populate('entrepreneur', 'businessName');
      } else {
        requests = await ServiceRequest.find().populate('customer', 'fullName email phone').populate('entrepreneur', 'businessName');
      }
      res.json(requests || []);
    } else {
      requests = await ServiceRequest.find({ customer: req.user._id }).populate('entrepreneur', 'businessName location');
      res.json(requests || []);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update service request status
// @route   PUT /api/services/:id/status
// @access  Private/Entrepreneur
const updateServiceStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await ServiceRequest.findById(req.params.id);

    if (request) {
      request.status = status;
      const updatedRequest = await request.save();
      res.json(updatedRequest);
    } else {
      res.status(404).json({ message: 'Request not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createServiceRequest, getMyServiceRequests, updateServiceStatus };
