const mongoose = require('mongoose');

const entrepreneurSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  businessName: { type: String, required: true },
  profession: { type: String }, // e.g., Cobbler, Tailor, Potter
  description: { type: String },
  experience: { type: String },
  skills: [{ type: String }],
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
  // GeoJSON Point, [lng, lat] order per MongoDB convention. Derived from
  // cityState via server/utils/cityCoordinates.js at creation time (see
  // authController.registerUser and seeder.js) - not user-entered, so it's
  // an approximation of the entrepreneur's city, not their exact address.
  geo: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: undefined } // [lng, lat]
  }
}, { timestamps: true });

// Supports the "nearby entrepreneurs" geolocation feature and the
// interactive map (real $near / $geoNear queries instead of computing
// distance for every document in application code).
entrepreneurSchema.index({ geo: '2dsphere' });

// Supports the stats endpoint: counting entrepreneur profiles for a set
// of approved user ids, and getting distinct cities, without scanning
// the whole collection.
entrepreneurSchema.index({ user: 1 });
entrepreneurSchema.index({ cityState: 1 });
entrepreneurSchema.index({ skills: 1 });
entrepreneurSchema.index({ profession: 1 });

module.exports = mongoose.model('Entrepreneur', entrepreneurSchema);
