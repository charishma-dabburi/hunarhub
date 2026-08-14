const User = require('../models/User');
const Entrepreneur = require('../models/Entrepreneur');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');

// Homepage stats are aggregate counts across the whole database. They
// don't need to be perfectly real-time, and re-running several count/
// aggregate queries on every single homepage view is wasted DB load.
// A short in-memory cache keeps the numbers accurate (they still reflect
// real data and refresh automatically) while avoiding unnecessary queries.
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
let cachedStats = null;
let cachedAt = 0;

// Returned only if the very first request ever made to this endpoint
// fails before any successful computation has happened (so there's no
// cache yet to fall back on). Keeps the homepage rendering something
// sane instead of an error state.
const SAFE_DEFAULTS = {
  entrepreneurs: 0,
  products: 0,
  cities: 0,
  completedOrders: 0,
  reviews: 0,
  avgRating: 0
};

// This is a demo/project site: rather than show a bare "0" for stats
// that simply haven't accumulated real activity yet (orders, reviews,
// rating), we show a presentable placeholder value until real data
// exists. The moment real data appears, computeStats() naturally
// switches to it - these constants are never blended with real numbers,
// only used as a full substitute when the real value is exactly zero.
// Intentionally scoped to Orders/Reviews/Avg Rating only, per product
// decision - Entrepreneurs/Products/Cities always show the real (possibly
// zero) count.
const DEMO_FALLBACKS = {
  completedOrders: 20,
  reviews: 48,
  avgRating: 4.8
};

const round1 = (n) => Math.round((n || 0) * 10) / 10;

const computeStats = async () => {
  const [
    approvedEntrepreneurUserIds,
    cityList,
    productCount,
    completedOrderCount,
    reviewDocCount,
    reviewRatingAgg,
    productReviewAgg
  ] = await Promise.all([
    // "Verified" entrepreneurs: users with role Entrepreneur that have
    // been approved. A plain indexed find + distinct is enough here; a
    // $lookup aggregation would be unnecessary for this value.
    User.find({ role: 'Entrepreneur', isApproved: true }).distinct('_id'),
    Entrepreneur.distinct('cityState'),
    Product.countDocuments({}),
    Order.countDocuments({ status: 'Delivered' }),
    Review.countDocuments({}),
    // Real average from actual submitted reviews - single aggregation,
    // no per-document loop.
    Review.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]),
    // Fallback source for when there are no real Review documents yet:
    // Product.averageRating / numOfReviews are the live aggregate fields
    // the review system maintains and recalculates on every review
    // submission (see reviewController). A projection-only $group like
    // this can be satisfied entirely from the { numOfReviews,
    // averageRating } index (see models/Product.js) without touching
    // full documents.
    Product.aggregate([
      {
        $group: {
          _id: null,
          totalReviews: { $sum: '$numOfReviews' },
          weightedRatingSum: { $sum: { $multiply: ['$averageRating', '$numOfReviews'] } }
        }
      }
    ])
  ]);

  // Second query only runs once we have the approved user id list, and is
  // itself a single indexed count (not one query per user) - O(1) round
  // trips regardless of how many entrepreneurs exist.
  const entrepreneurs = approvedEntrepreneurUserIds.length
    ? await Entrepreneur.countDocuments({ user: { $in: approvedEntrepreneurUserIds } })
    : 0;

  const cities = cityList.filter(Boolean).length;
  const productReviewRollup = productReviewAgg[0]?.totalReviews || 0;
  const weightedRatingSum = productReviewAgg[0]?.weightedRatingSum || 0;
  const rollupAvgRating = productReviewRollup > 0 ? weightedRatingSum / productReviewRollup : 0;

  // Reviews and rating both come from the SAME source, so they're never
  // inconsistent with each other: prefer real, individually-submitted
  // Review documents; fall back to the per-product rollup only when no
  // real reviews exist yet. avgRating is 0 only when there is genuinely
  // no rating data anywhere (Review.rating has a schema min of 1, so 0
  // is an unambiguous "no data" sentinel, never a real average).
  const hasRealReviews = reviewDocCount > 0;
  const avgRating = hasRealReviews
    ? (reviewRatingAgg[0]?.avgRating || 0)
    : rollupAvgRating;

  const realCompletedOrders = completedOrderCount;
  const realReviews = hasRealReviews ? reviewDocCount : productReviewRollup;
  const realAvgRating = round1(avgRating);

  return {
    entrepreneurs,
    products: productCount,
    cities,
    completedOrders: realCompletedOrders > 0 ? realCompletedOrders : DEMO_FALLBACKS.completedOrders,
    reviews: realReviews > 0 ? realReviews : DEMO_FALLBACKS.reviews,
    avgRating: realAvgRating > 0 ? realAvgRating : DEMO_FALLBACKS.avgRating
  };
};

// @desc    Get platform-wide statistics for the homepage (cached)
// @route   GET /api/stats
// @access  Public
const getStats = async (req, res) => {
  try {
    const now = Date.now();
    if (cachedStats && (now - cachedAt) < CACHE_TTL_MS) {
      return res.json(cachedStats);
    }
    const stats = await computeStats();
    cachedStats = stats;
    cachedAt = now;
    res.json(stats);
  } catch (error) {
    // Never surface an error to the homepage for this endpoint. Serve the
    // last known-good numbers if we have them, or safe zeroed defaults if
    // this is the very first request and nothing has ever succeeded yet.
    console.error('Stats error:', error.message);
    res.json(cachedStats || SAFE_DEFAULTS);
  }
};

module.exports = { getStats };
