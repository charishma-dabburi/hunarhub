const User = require('../models/User');
const Entrepreneur = require('../models/Entrepreneur');
const Product = require('../models/Product');
const Order = require('../models/Order');

const round1 = (n) => Math.round((n || 0) * 10) / 10;
const round2 = (n) => Math.round((n || 0) * 100) / 100;

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Fills in zero-value months so charts show a continuous last-N-months
// range instead of only the months that happen to have data.
const fillMonthSeries = (aggResults, monthsBack, valueKeys) => {
  const now = new Date();
  const byKey = new Map(aggResults.map((r) => [`${r._id.year}-${r._id.month}`, r]));
  const series = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    const found = byKey.get(key);
    const entry = { month: `${MONTH_LABELS[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}` };
    valueKeys.forEach((k) => { entry[k] = found ? round2(found[k] || 0) : 0; });
    series.push(entry);
  }
  return series;
};

// @desc    Real, aggregation-based analytics for the logged-in entrepreneur
// @route   GET /api/dashboard/entrepreneur
// @access  Private/Entrepreneur
const getEntrepreneurDashboard = async (req, res) => {
  try {
    const entrepreneurProfile = await Entrepreneur.findOne({ user: req.user._id }).select('_id');
    if (!entrepreneurProfile) {
      return res.status(404).json({ message: 'Entrepreneur profile not found for this account.' });
    }
    const entrepreneurId = entrepreneurProfile._id;
    const productIds = await Product.find({ entrepreneur: entrepreneurId }).distinct('_id');

    const [productCount, reviewAgg, totalsAgg, monthlyAgg, topProductsAgg] = await Promise.all([
      Product.countDocuments({ entrepreneur: entrepreneurId }),

      Product.aggregate([
        { $match: { entrepreneur: entrepreneurId } },
        { $group: { _id: null, totalReviews: { $sum: '$numOfReviews' }, weightedRatingSum: { $sum: { $multiply: ['$averageRating', '$numOfReviews'] } } } }
      ]),

      productIds.length ? Order.aggregate([
        { $unwind: '$orderItems' },
        { $match: { 'orderItems.product': { $in: productIds } } },
        { $group: { _id: null, revenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } }, orderIds: { $addToSet: '$_id' } } }
      ]) : [],

      productIds.length ? Order.aggregate([
        { $unwind: '$orderItems' },
        { $match: { 'orderItems.product': { $in: productIds } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            revenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } },
            unitsSold: { $sum: '$orderItems.quantity' },
            orderIds: { $addToSet: '$_id' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]) : [],

      productIds.length ? Order.aggregate([
        { $unwind: '$orderItems' },
        { $match: { 'orderItems.product': { $in: productIds } } },
        { $group: { _id: '$orderItems.product', revenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } }, unitsSold: { $sum: '$orderItems.quantity' } } },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
        { $unwind: '$product' },
        { $project: { _id: 0, name: '$product.name', revenue: 1, unitsSold: 1 } }
      ]) : []
    ]);

    const totalReviews = reviewAgg[0]?.totalReviews || 0;
    const weightedRatingSum = reviewAgg[0]?.weightedRatingSum || 0;
    const avgRating = totalReviews > 0 ? round1(weightedRatingSum / totalReviews) : 0;
    const totalRevenue = round2(totalsAgg[0]?.revenue || 0);
    const totalOrders = totalsAgg[0]?.orderIds?.length || 0;

    const monthly = monthlyAgg.map((m) => ({
      ...m,
      orderCount: m.orderIds.length
    }));

    res.json({
      cards: {
        revenue: totalRevenue,
        orders: totalOrders,
        products: productCount,
        reviews: totalReviews,
        rating: avgRating
      },
      charts: {
        monthlyRevenue: fillMonthSeries(monthly, 6, ['revenue']),
        monthlySales: fillMonthSeries(monthly, 6, ['unitsSold']),
        ordersPerMonth: fillMonthSeries(monthly, 6, ['orderCount']),
        topProducts: topProductsAgg
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Real, aggregation-based analytics for the admin dashboard
// @route   GET /api/dashboard/admin
// @access  Private/Admin
const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers, totalEntrepreneurs, totalCustomers, totalProducts, totalOrders,
      revenueAgg, userGrowthAgg, revenueGrowthAgg, categoryAgg, orderStatusAgg, topCitiesAgg
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'Entrepreneur' }),
      User.countDocuments({ role: 'Customer' }),
      Product.countDocuments({}),
      Order.countDocuments({}),

      Order.aggregate([{ $group: { _id: null, revenue: { $sum: '$totalPrice' } } }]),

      User.aggregate([
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),

      Order.aggregate([
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$totalPrice' } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),

      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
        { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
        { $project: { _id: 0, name: { $ifNull: ['$category.name', 'Uncategorized'] }, count: 1 } },
        { $sort: { count: -1 } }
      ]),

      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { _id: 0, status: '$_id', count: 1 } }
      ]),

      Entrepreneur.aggregate([
        { $match: { cityState: { $nin: [null, ''] } } },
        { $group: { _id: '$cityState', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
        { $project: { _id: 0, city: '$_id', count: 1 } }
      ])
    ]);

    res.json({
      cards: {
        totalUsers,
        entrepreneurs: totalEntrepreneurs,
        customers: totalCustomers,
        products: totalProducts,
        revenue: round2(revenueAgg[0]?.revenue || 0),
        orders: totalOrders
      },
      charts: {
        userGrowth: fillMonthSeries(userGrowthAgg, 6, ['count']),
        revenueGrowth: fillMonthSeries(revenueGrowthAgg, 6, ['revenue']),
        categoryDistribution: categoryAgg,
        orderStatus: orderStatusAgg,
        topCities: topCitiesAgg
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEntrepreneurDashboard, getAdminDashboard };
