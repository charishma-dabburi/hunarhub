const express = require('express');
const router = express.Router();
const Entrepreneur = require('../models/Entrepreneur');
const User = require('../models/User');

// @desc    Get all approved entrepreneurs with full unique profiles &
//          ratings (optionally limited via ?limit=N). Only returns
//          entrepreneurs whose linked user account is approved - matches
//          the same definition of "entrepreneurs" used by GET /api/stats,
//          so the counts always agree.
// @route   GET /api/entrepreneurs
// @access  Public
router.get('/', async (req, res) => {
  try {
    // limit=0 (default) means "no limit" in MongoDB, so existing callers
    // that don't pass ?limit keep getting the full approved list.
    const limit = parseInt(req.query.limit, 10) || 0;

    const approvedUserIds = await User.find({ role: 'Entrepreneur', isApproved: true }).distinct('_id');
    let query = Entrepreneur.find({ user: { $in: approvedUserIds } })
      .sort({ createdAt: -1 })
      .populate('user', 'fullName email phone isApproved');
    if (limit) query = query.limit(limit);

    const profiles = await query;
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Count approved entrepreneurs grouped by profession (used by
//          the homepage "Browse by Category" section - real counts, not
//          hardcoded numbers)
// @route   GET /api/entrepreneurs/profession-counts
// @access  Public
router.get('/profession-counts', async (req, res) => {
  try {
    const approvedUserIds = await User.find({ role: 'Entrepreneur', isApproved: true }).distinct('_id');
    const counts = await Entrepreneur.aggregate([
      { $match: { user: { $in: approvedUserIds } } },
      { $group: { _id: '$profession', count: { $sum: 1 } } }
    ]);
    // { "Cobbler": 3, "Tailor": 5, ... } - easy for the frontend to look up by name
    const countsByProfession = {};
    counts.forEach((c) => { if (c._id) countsByProfession[c._id] = c.count; });
    res.json(countsByProfession);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get entrepreneurs near a given point, sorted by distance
// @route   GET /api/entrepreneurs/nearby?lat=&lng=&maxDistanceKm=
// @access  Public
router.get('/nearby', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ message: 'lat and lng query params are required' });
    }
    const maxDistanceKm = Math.min(parseFloat(req.query.maxDistanceKm) || 100, 2000);

    const approvedUserIds = await User.find({ role: 'Entrepreneur', isApproved: true }).distinct('_id');

    // Real MongoDB geospatial query against the 2dsphere index - no
    // in-application distance loop, no N+1.
    const profiles = await Entrepreneur.find({
      user: { $in: approvedUserIds },
      geo: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: maxDistanceKm * 1000
        }
      }
    })
      .limit(20)
      .populate('user', 'fullName email phone isApproved');

    res.json(profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all entrepreneurs that have map coordinates (for the
//          interactive map - excludes any without a resolved location)
// @route   GET /api/entrepreneurs/map
// @access  Public
router.get('/map', async (req, res) => {
  try {
    const approvedUserIds = await User.find({ role: 'Entrepreneur', isApproved: true }).distinct('_id');
    const profiles = await Entrepreneur.find({
      user: { $in: approvedUserIds },
      'geo.coordinates': { $exists: true, $ne: [] }
    })
      .select('businessName profession cityState geo profilePhoto rating')
      .limit(300);
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get entrepreneur profile by ID (supports either Entrepreneur ID or User ID)
// @route   GET /api/entrepreneurs/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    let profile = await Entrepreneur.findById(req.params.id).populate('user', 'fullName email phone isApproved');
    if (!profile) {
      // Try finding by user ID
      profile = await Entrepreneur.findOne({ user: req.params.id }).populate('user', 'fullName email phone isApproved');
    }
    if (!profile) {
      return res.status(404).json({ message: 'Entrepreneur profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
