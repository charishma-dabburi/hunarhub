const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  entrepreneur: { type: mongoose.Schema.Types.ObjectId, ref: 'Entrepreneur', required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  discount: { type: Number, default: 0 },
  stock: { type: Number, required: true, default: 10 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  images: [{ type: String }], // Unique images
  location: { type: String },
  averageRating: { type: Number, default: 4.8 },
  numOfReviews: { type: Number, default: 12 }
}, { timestamps: true });

// Covers the stats endpoint's review/rating rollup aggregation
// ($group summing numOfReviews and averageRating*numOfReviews) so it can
// be answered from the index alone instead of scanning full documents.
productSchema.index({ numOfReviews: 1, averageRating: 1 });

// Supports the marketplace's filter/sort combinations (category + price
// range + rating threshold, and sorting by price/rating) without a
// collection scan.
productSchema.index({ category: 1, price: 1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ location: 1 });
productSchema.index({ entrepreneur: 1 });

module.exports = mongoose.model('Product', productSchema);
