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

module.exports = mongoose.model('Product', productSchema);
