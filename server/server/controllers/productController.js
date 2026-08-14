const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Entrepreneur = require('../models/Entrepreneur');

// Shared population shape so every product response looks identical.
const ENTREPRENEUR_POPULATE = {
  path: 'entrepreneur',
  select: 'businessName profession location cityState profilePhoto user rating reviewsCount',
  populate: { path: 'user', select: 'fullName email phone' },
};

const populateProduct = (query) =>
  query.populate('category', 'name').populate(ENTREPRENEUR_POPULATE);

// Resolve (or lazily create) the Entrepreneur profile that owns products for a user.
// Phase 2 will add a full onboarding flow; for now we auto-provision a minimal
// profile so an entrepreneur can list products immediately.
const getOrCreateEntrepreneurProfile = async (user) => {
  let profile = await Entrepreneur.findOne({ user: user._id });
  if (!profile) {
    profile = await Entrepreneur.create({
      user: user._id,
      businessName: user.fullName ? `${user.fullName}'s Workshop` : 'My Workshop',
    });
  }
  return profile;
};

// Returns true if the user may modify/delete the given product.
const userOwnsProduct = async (user, product) => {
  if (user.role === 'Admin') return true;
  const profile = await Entrepreneur.findOne({ user: user._id });
  if (!profile) return false;
  return product.entrepreneur.toString() === profile._id.toString();
};

// @desc    Get all products (optional ?entrepreneur= & ?category= filters)
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const filter = {};
    if (req.query.entrepreneur && mongoose.isValidObjectId(req.query.entrepreneur)) {
      filter.entrepreneur = req.query.entrepreneur;
    }
    if (req.query.category && mongoose.isValidObjectId(req.query.category)) {
      filter.category = req.query.category;
    }
    const products = await populateProduct(Product.find(filter)).sort({ createdAt: -1 }).lean();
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
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const product = await populateProduct(Product.findById(req.params.id)).lean();
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product (owned by the logged-in entrepreneur)
// @route   POST /api/products
// @access  Private/Entrepreneur|Admin
const createProduct = async (req, res) => {
  try {
    const { name, description, price, originalPrice, discount, stock, category, images, location } = req.body;

    const errors = [];
    if (!name || !name.trim()) errors.push('Product name is required');
    if (!description || !description.trim()) errors.push('Description is required');
    if (price === undefined || price === null || isNaN(Number(price)) || Number(price) < 0) {
      errors.push('A valid price is required');
    }
    if (!category || !mongoose.isValidObjectId(category)) errors.push('A valid category is required');
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });

    const categoryExists = await Category.findById(category);
    if (!categoryExists) return res.status(400).json({ message: 'Selected category does not exist' });

    // Ownership is derived from the authenticated user — never trusted from the body.
    const profile = await getOrCreateEntrepreneurProfile(req.user);

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      originalPrice: originalPrice !== undefined && originalPrice !== '' ? Number(originalPrice) : undefined,
      discount: discount !== undefined && discount !== '' ? Number(discount) : 0,
      stock: stock !== undefined && stock !== '' ? Number(stock) : 10,
      category,
      entrepreneur: profile._id,
      images: Array.isArray(images) ? images : images ? [images] : [],
      location: location || profile.location,
    });

    const populated = await populateProduct(Product.findById(product._id));
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Entrepreneur|Admin (owner only)
const updateProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (!(await userOwnsProduct(req.user, product))) {
      return res.status(403).json({ message: 'You are not allowed to modify this product' });
    }

    const { name, description, price, originalPrice, discount, stock, category, images, location } = req.body;

    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description.trim();
    if (price !== undefined) {
      if (isNaN(Number(price)) || Number(price) < 0) {
        return res.status(400).json({ message: 'A valid price is required' });
      }
      product.price = Number(price);
    }
    if (originalPrice !== undefined && originalPrice !== '') product.originalPrice = Number(originalPrice);
    if (discount !== undefined && discount !== '') product.discount = Number(discount);
    if (stock !== undefined && stock !== '') product.stock = Number(stock);
    if (category !== undefined) {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({ message: 'A valid category is required' });
      }
      product.category = category;
    }
    if (images !== undefined) product.images = Array.isArray(images) ? images : [images];
    if (location !== undefined) product.location = location;

    const updated = await product.save();
    const populated = await populateProduct(Product.findById(updated._id));
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Entrepreneur|Admin (owner only)
const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (!(await userOwnsProduct(req.user, product))) {
      return res.status(403).json({ message: 'You are not allowed to delete this product' });
    }

    await product.deleteOne();
    res.json({ message: 'Product removed', _id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
