const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      name: { type: String, required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true },
      image: { type: String }
    }
  ],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  paymentMethod: { type: String, required: true, default: 'CashOnDelivery' },
  totalPrice: { type: Number, required: true, default: 0.0 },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Packed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  // Real, timestamped record of each status transition, so the order
  // tracking timeline can show genuine per-stage times instead of
  // inferring/fabricating them. 'Processing' is kept as a valid status
  // value (not a statusHistory stage) purely for backward compatibility
  // with orders seeded/created before this field existed.
  statusHistory: [
    {
      status: { type: String, required: true },
      timestamp: { type: Date, default: Date.now }
    }
  ],
  isPaid: { type: Boolean, default: false },
  paidAt: { type: Date },
  isDelivered: { type: Boolean, default: false },
  deliveredAt: { type: Date }
}, { timestamps: true });

// Supports the stats endpoint's countDocuments({ status: 'Delivered' })
// without a collection scan.
orderSchema.index({ status: 1 });
// Supports getMyOrders (find by customer, naturally recency-ordered).
orderSchema.index({ customer: 1, createdAt: -1 });
// Supports the entrepreneur/admin dashboards' month-grouped revenue and
// order aggregations.
orderSchema.index({ createdAt: 1 });

module.exports = mongoose.model('Order', orderSchema);
