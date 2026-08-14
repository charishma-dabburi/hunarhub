const Product = require('../models/Product');
const Category = require('../models/Category');
const Entrepreneur = require('../models/Entrepreneur');
const Order = require('../models/Order');

const ENTREPRENEUR_SELECT = 'businessName profession location cityState profilePhoto user rating reviewsCount skills';

// @desc    Get all products with optional search/filter/sort (optionally
//          limited via ?limit=N, e.g. for homepage previews)
// @route   GET /api/products
//          Query params (all optional, all backward-compatible - omitting
//          every param returns exactly what this endpoint always returned):
//            search    - matches product name/description/location (case-insensitive)
//            category  - Category ObjectId
//            location  - exact match on Product.location (city/state as stored)
//            minPrice, maxPrice - Product.price range
//            minRating - minimum Product.averageRating
//            skill     - matches an entrepreneur's skills array
//            sort      - newest (default) | rating | price_asc | price_desc | bestselling
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { search, category, location, minPrice, maxPrice, minRating, skill, sort } = req.query;
    const limit = parseInt(req.query.limit, 10) || 0;

    const query = {};

    if (search && search.trim()) {
      const re = new RegExp(search.trim(), 'i');
      query.$or = [{ name: re }, { description: re }, { location: re }];
    }
    if (category) query.category = category;
    if (location) query.location = location;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (minRating) query.averageRating = { $gte: Number(minRating) };

    // Skill lives on the Entrepreneur, not the Product, so resolve matching
    // entrepreneur ids first (indexed lookup, same pattern used by the
    // stats endpoint) rather than an aggregation join.
    if (skill && skill.trim()) {
      const entrepreneurIds = await Entrepreneur.find({ skills: skill.trim() }).distinct('_id');
      query.entrepreneur = { $in: entrepreneurIds };
    }

    let productQuery = Product.find(query)
      .populate('category', 'name')
      .populate({
        path: 'entrepreneur',
        select: ENTREPRENEUR_SELECT,
        populate: { path: 'user', select: 'fullName email phone' }
      });

    if (sort === 'rating') {
      productQuery = productQuery.sort({ averageRating: -1 });
    } else if (sort === 'price_asc') {
      productQuery = productQuery.sort({ price: 1 });
    } else if (sort === 'price_desc') {
      productQuery = productQuery.sort({ price: -1 });
    } else if (sort !== 'bestselling') {
      // 'newest' (default when no/unrecognized sort given - same as before)
      productQuery = productQuery.sort({ createdAt: -1 });
    }
    // 'bestselling' is handled after the query resolves, since it depends
    // on real order data rather than a field on Product itself.

    if (limit) productQuery = productQuery.limit(limit);

    let products = await productQuery;

    if (sort === 'bestselling') {
      const soldCounts = await Order.aggregate([
        { $unwind: '$orderItems' },
        { $group: { _id: '$orderItems.product', totalSold: { $sum: '$orderItems.quantity' } } }
      ]);
      const soldMap = new Map(soldCounts.map((s) => [String(s._id), s.totalSold]));
      products = [...products].sort(
        (a, b) => (soldMap.get(String(b._id)) || 0) - (soldMap.get(String(a._id)) || 0)
      );
      if (limit) products = products.slice(0, limit);
    }

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name')
      .populate({
        path: 'entrepreneur',
        select: ENTREPRENEUR_SELECT,
        populate: { path: 'user', select: 'fullName email phone' }
      });
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get products related to a given product (same category, same
//          entrepreneur, and similar rating), deduplicated, excluding the
//          product itself. Runs 3 bounded queries in parallel - not N+1,
//          doesn't scale with catalog size.
// @route   GET /api/products/:id/related
// @access  Public
const getRelatedProducts = async (req, res) => {
  try {
    const base = await Product.findById(req.params.id).select('category entrepreneur averageRating');
    if (!base) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const PER_GROUP_LIMIT = 4;
    const rating = base.averageRating || 4.8;

    const [sameCategory, sameEntrepreneur, similarRating] = await Promise.all([
      Product.find({ category: base.category, _id: { $ne: base._id } })
        .limit(PER_GROUP_LIMIT)
        .populate('category', 'name')
        .populate({ path: 'entrepreneur', select: ENTREPRENEUR_SELECT }),
      Product.find({ entrepreneur: base.entrepreneur, _id: { $ne: base._id } })
        .limit(PER_GROUP_LIMIT)
        .populate('category', 'name')
        .populate({ path: 'entrepreneur', select: ENTREPRENEUR_SELECT }),
      Product.find({
        _id: { $ne: base._id },
        averageRating: { $gte: rating - 0.3, $lte: rating + 0.3 }
      })
        .limit(PER_GROUP_LIMIT)
        .populate('category', 'name')
        .populate({ path: 'entrepreneur', select: ENTREPRENEUR_SELECT })
    ]);

    const merged = new Map();
    [...sameCategory, ...sameEntrepreneur, ...similarRating].forEach((p) => {
      merged.set(String(p._id), p);
    });

    res.json([...merged.values()].slice(0, 8));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get trending products, ranked by real units sold in the last
//          30 days (falls back to overall rating for products with no
//          recent orders, so the list is never empty on a quiet demo DB)
// @route   GET /api/products/trending
// @access  Public
const getTrendingProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 8;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const trendingAgg = await Order.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $unwind: '$orderItems' },
      { $group: { _id: '$orderItems.product', unitsSold: { $sum: '$orderItems.quantity' } } },
      { $sort: { unitsSold: -1 } },
      { $limit: limit }
    ]);

    let productIds = trendingAgg.map((t) => t._id);
    let trendingMap = new Map(trendingAgg.map((t) => [String(t._id), t.unitsSold]));

    if (productIds.length < limit) {
      // Not enough recent order activity to fill the list - top up with
      // highest-rated products (still real data, just a different signal).
      const fillerProducts = await Product.find({ _id: { $nin: productIds } })
        .sort({ averageRating: -1, numOfReviews: -1 })
        .limit(limit - productIds.length)
        .select('_id');
      productIds = [...productIds, ...fillerProducts.map((p) => p._id)];
    }

    const products = await Product.find({ _id: { $in: productIds } })
      .populate('category', 'name')
      .populate({ path: 'entrepreneur', select: ENTREPRENEUR_SELECT });

    // Preserve trending order (Mongo doesn't guarantee $in order).
    const productMap = new Map(products.map((p) => [String(p._id), p]));
    const ordered = productIds.map((id) => productMap.get(String(id))).filter(Boolean);

    res.json(ordered.map((p) => ({ ...p.toObject(), unitsSoldRecently: trendingMap.get(String(p._id)) || 0 })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Entrepreneur
const createProduct = async (req, res) => {
  try {
    const { name, description, price, originalPrice, discount, stock, category, images, location } = req.body;

    const entrepreneurProfile = await Entrepreneur.findOne({ user: req.user._id }).select('_id location');
    if (!entrepreneurProfile) {
      return res.status(404).json({ message: 'Entrepreneur profile not found for this account.' });
    }

    const product = new Product({
      name,
      description,
      price,
      originalPrice,
      discount,
      stock,
      category,
      entrepreneur: entrepreneurProfile._id,
      images,
      location: location || entrepreneurProfile.location
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Entrepreneur (must own it) or Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (req.user.role !== 'Admin') {
      const entrepreneurProfile = await Entrepreneur.findOne({ user: req.user._id }).select('_id');
      if (!entrepreneurProfile || String(product.entrepreneur) !== String(entrepreneurProfile._id)) {
        return res.status(403).json({ message: 'Not authorized to delete this product' });
      }
    }

    await product.deleteOne();
    res.json({ message: 'Product removed', _id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get the logged-in entrepreneur's own products
// @route   GET /api/products/mine
// @access  Private/Entrepreneur
const getMyProducts = async (req, res) => {
  try {
    const entrepreneurProfile = await Entrepreneur.findOne({ user: req.user._id }).select('_id');
    if (!entrepreneurProfile) {
      return res.status(404).json({ message: 'Entrepreneur profile not found for this account.' });
    }
    const products = await Product.find({ entrepreneur: entrepreneurProfile._id })
      .sort({ createdAt: -1 })
      .populate('category', 'name');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProducts, getProductById, getRelatedProducts, getTrendingProducts, createProduct, deleteProduct, getMyProducts };
