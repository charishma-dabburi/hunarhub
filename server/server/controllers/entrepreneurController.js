const mongoose = require('mongoose');
const Entrepreneur = require('../models/Entrepreneur');

// Fields a user is allowed to set on their own entrepreneur profile.
const EDITABLE_FIELDS = [
  'businessName', 'profession', 'description', 'experience', 'skills', 'categories',
  'location', 'cityState', 'availability', 'profilePhoto', 'portfolioImages',
  'languagesSpoken', 'serviceAreas', 'startingPrice', 'responseTime',
  'servicesOffered', 'experienceTimeline', 'accentColor',
  'isOnline', 'onVacation', 'weeklySchedule',
];

// @desc    Get all entrepreneurs with full profiles & ratings
// @route   GET /api/entrepreneurs
// @access  Public
const getEntrepreneurs = async (req, res) => {
  try {
    const profiles = await Entrepreneur.find().populate('user', 'fullName email phone isApproved').lean();
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get the logged-in user's own entrepreneur profile
// @route   GET /api/entrepreneurs/me/profile
// @access  Private
const getMyProfile = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ user: req.user._id }).populate('user', 'fullName email phone isApproved').lean();
    if (!profile) {
      return res.status(404).json({ message: 'No entrepreneur profile yet', code: 'NO_PROFILE' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or update the logged-in user's entrepreneur profile
// @route   POST /api/entrepreneurs  |  PUT /api/entrepreneurs/me
// @access  Private/Entrepreneur|Admin
const upsertMyProfile = async (req, res) => {
  try {
    const payload = {};
    for (const field of EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) payload[field] = req.body[field];
    }

    let profile = await Entrepreneur.findOne({ user: req.user._id });

    if (profile) {
      Object.assign(profile, payload);
      if (!profile.businessName || !profile.businessName.trim()) {
        return res.status(400).json({ message: 'Business name is required' });
      }
      await profile.save();
    } else {
      if (!payload.businessName || !payload.businessName.trim()) {
        return res.status(400).json({ message: 'Business name is required to create a profile' });
      }
      profile = await Entrepreneur.create({ ...payload, user: req.user._id });
    }

    const populated = await Entrepreneur.findById(profile._id).populate('user', 'fullName email phone isApproved');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get entrepreneur profile by ID (supports Entrepreneur ID or User ID)
// @route   GET /api/entrepreneurs/:id
// @access  Public
const getEntrepreneurById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Entrepreneur profile not found' });
    }
    let profile = await Entrepreneur.findById(req.params.id).populate('user', 'fullName email phone isApproved').lean();
    if (!profile) {
      profile = await Entrepreneur.findOne({ user: req.params.id }).populate('user', 'fullName email phone isApproved').lean();
    }
    if (!profile) {
      return res.status(404).json({ message: 'Entrepreneur profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEntrepreneurs, getMyProfile, upsertMyProfile, getEntrepreneurById };
