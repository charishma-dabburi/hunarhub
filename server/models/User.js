const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Customer', 'Entrepreneur', 'Admin'], default: 'Customer' },
  isApproved: { type: Boolean, default: false }, // Only relevant for Entrepreneurs
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  resetPasswordToken: { type: String },
  resetPasswordExpire: { type: Date }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Supports the stats endpoint's "verified entrepreneurs" lookup
// (find users with role: 'Entrepreneur', isApproved: true) without a
// collection scan.
userSchema.index({ role: 1, isApproved: 1 });
// Supports the admin dashboard's user-growth-by-month aggregation.
userSchema.index({ createdAt: 1 });
// Supports the forgot-password flow's token lookup.
userSchema.index({ resetPasswordToken: 1 });

module.exports = mongoose.model('User', userSchema);
