const Review = require('../models/Review');
const Product = require('../models/Product');
const Entrepreneur = require('../models/Entrepreneur');
const { createNotification } = require('./notificationController');

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const { targetType, targetId, rating, comment, images } = req.body;

    const alreadyReviewed = await Review.findOne({
      user: req.user._id,
      targetId
    });

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'Already reviewed' });
    }

    const review = new Review({
      user: req.user._id,
      targetType,
      targetId,
      rating,
      comment,
      images: Array.isArray(images) ? images.slice(0, 5) : []
    });

    await review.save();

    // If it's a product, update average rating
    if (targetType === 'Product') {
      const product = await Product.findById(targetId);
      if (product) {
        const reviews = await Review.find({ targetId });
        product.numOfReviews = reviews.length;
        product.averageRating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
        await product.save();

        try {
          const entrepreneur = await Entrepreneur.findById(product.entrepreneur).select('user');
          if (entrepreneur) {
            await createNotification(
              entrepreneur.user,
              'New Review Received',
              `Your product "${product.name}" received a ${rating}-star review.`,
              'review'
            );
          }
        } catch (notifyError) {
          console.error('Review notification error:', notifyError.message);
        }
      }
    } else if (targetType === 'Entrepreneur') {
      try {
        const entrepreneur = await Entrepreneur.findById(targetId).select('user businessName');
        if (entrepreneur) {
          await createNotification(
            entrepreneur.user,
            'New Review Received',
            `${entrepreneur.businessName} received a ${rating}-star review.`,
            'review'
          );
        }
      } catch (notifyError) {
        console.error('Review notification error:', notifyError.message);
      }
    }

    res.status(201).json({ message: 'Review added' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a specific target
// @route   GET /api/reviews/:targetId
// @access  Public
const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ targetId: req.params.targetId }).populate('user', 'fullName');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReview, getReviews };
