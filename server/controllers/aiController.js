const Category = require('../models/Category');
const Product = require('../models/Product');
const Entrepreneur = require('../models/Entrepreneur');
const { parseSearchQuery, generateProductCopy, suggestCategory } = require('../utils/aiEngine');

// @desc    Parse a natural-language search query into structured
//          marketplace filters (search/category/location/minPrice/
//          maxPrice/minRating), ready to pass straight to GET /api/products
// @route   POST /api/ai/search
// @body    { query: "Show handmade pottery below ₹1000 in Hyderabad" }
// @access  Public
// @note    Rule-based keyword/pattern extraction - no paid AI API used.
const aiSearch = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ message: 'query is required' });
    }

    const [categories, locations] = await Promise.all([
      Category.find().select('name'),
      Product.distinct('location')
    ]);

    const filters = parseSearchQuery(query, {
      knownCategories: categories,
      knownLocations: locations.filter(Boolean)
    });

    res.json({ query, filters });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate a product description, feature bullets, SEO title, and
//          SEO keywords for an entrepreneur's new product listing.
// @route   POST /api/ai/generate-description
// @body    { name, categoryId, material }
// @access  Private/Entrepreneur
// @note    Template-based generation, not a generative model - no paid
//          AI API used.
const aiGenerateDescription = async (req, res) => {
  try {
    const { name, categoryId, material } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'name is required' });
    }

    const [category, entrepreneurProfile] = await Promise.all([
      categoryId ? Category.findById(categoryId).select('name') : null,
      Entrepreneur.findOne({ user: req.user._id }).select('businessName location')
    ]);

    const copy = generateProductCopy({
      name: name.trim(),
      categoryName: category?.name,
      location: entrepreneurProfile?.location,
      material,
      entrepreneurName: entrepreneurProfile?.businessName
    });

    res.json(copy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Suggest the best-matching real category for a product based on
//          its name/description.
// @route   POST /api/ai/suggest-category
// @body    { name, description }
// @access  Private/Entrepreneur
// @note    Keyword-overlap scoring against real DB categories - no paid
//          AI API used.
const aiSuggestCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const categories = await Category.find().select('name');
    const result = suggestCategory({ name: name || '', description: description || '' }, categories);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { aiSearch, aiGenerateDescription, aiSuggestCategory };
