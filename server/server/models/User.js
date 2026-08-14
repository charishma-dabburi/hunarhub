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
  isSuspended: { type: Boolean, default: false }, // admin can suspend an account
  savedEntrepreneurs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Entrepreneur' }]
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  // Only (re)hash when the password field actually changed. The missing `return`
  // here previously let non-password updates (profile edits, wishlist toggles)
  // fall through and re-hash an already-hashed password, locking the user out.
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
