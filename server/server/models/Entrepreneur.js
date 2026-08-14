const mongoose = require('mongoose');

const entrepreneurSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  businessName: { type: String, required: true },
  profession: { type: String }, // e.g., Cobbler, Tailor, Potter
  description: { type: String },
  experience: { type: String },
  skills: [{ type: String }],
  categories: [{ type: String }], // craft categories the entrepreneur works in
  location: { type: String },
  cityState: { type: String },
  availability: { type: String },
  profilePhoto: { type: String }, // Unique Portrait URL
  portfolioImages: [{ type: String }],
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 15 },
  startingPrice: { type: Number, default: 20 },
  completedOrders: { type: Number, default: 45 },
  languagesSpoken: [{ type: String }],
  responseTime: { type: String, default: 'Within 1-2 hours' },
  serviceAreas: [{ type: String }],
  servicesOffered: [{
    title: { type: String },
    price: { type: Number },
    description: { type: String }
  }],
  experienceTimeline: [{
    year: { type: String },
    title: { type: String },
    description: { type: String }
  }],
  accentColor: { type: String, default: 'indigo' },
  isOnline: { type: Boolean, default: true }, // accepting orders/bookings
  onVacation: { type: Boolean, default: false },
  weeklySchedule: [{
    day: { type: String },
    open: { type: String },
    close: { type: String },
    closed: { type: Boolean, default: false }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Entrepreneur', entrepreneurSchema);
