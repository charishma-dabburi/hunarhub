const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Entrepreneur = require('../models/Entrepreneur');
const { createNotification } = require('./notificationController');

const VALID_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod } = req.body;

    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }

    const { address, city, postalCode, country } = shippingAddress || {};
    if (!address || !city || !postalCode || !country) {
      return res.status(400).json({ message: 'A complete shipping address (address, city, postal code, country) is required' });
    }

    // Validate every line item and compute totals server-side (never trust client prices).
    const validatedItems = [];
    const entrepreneurIds = new Set();
    let itemsTotal = 0;

    for (const item of orderItems) {
      const productId = item.product;
      if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({ message: 'Order contains an invalid product reference' });
      }
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ message: `Product no longer available: ${item.name || productId}` });
      }
      const quantity = Number(item.quantity ?? item.qty ?? 1);
      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: `Invalid quantity for ${product.name}` });
      }
      if (product.stock < quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name} (only ${product.stock} left)` });
      }

      validatedItems.push({
        product: product._id,
        name: product.name,
        quantity,
        price: product.price,
        image: product.images?.[0] || item.image,
      });
      itemsTotal += product.price * quantity;
      if (product.entrepreneur) entrepreneurIds.add(product.entrepreneur.toString());
    }

    const shippingPrice = Number(req.body.shippingPrice) >= 0 ? Number(req.body.shippingPrice) : 0;
    const totalPrice = itemsTotal + shippingPrice;

    const order = new Order({
      customer: req.user._id,
      orderItems: validatedItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'CashOnDelivery',
      totalPrice,
      status: 'Pending',
      statusHistory: [{ status: 'Pending', at: new Date(), note: 'Order placed' }],
    });

    const createdOrder = await order.save();

    for (const item of validatedItems) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
    }

    // Notifications: confirm to customer, alert each seller.
    await createNotification(req.user._id, 'Order placed', `Your order of ${validatedItems.length} item(s) totalling \u20b9${totalPrice} has been placed.`, 'order');
    const sellers = await Entrepreneur.find({ _id: { $in: [...entrepreneurIds] } }).select('user');
    for (const seller of sellers) {
      if (seller.user) await createNotification(seller.user, 'New order received', 'You have a new order for one of your products.', 'order');
    }

    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID (owner or admin only)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const order = await Order.findById(req.params.id).populate('customer', 'fullName email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const ownerId = order.customer._id ? order.customer._id.toString() : order.customer.toString();
    if (ownerId !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in customer's orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders that contain the logged-in entrepreneur's products
// @route   GET /api/orders/entrepreneur
// @access  Private/Entrepreneur|Admin
const getEntrepreneurOrders = async (req, res) => {
  try {
    let productIds;
    if (req.user.role === 'Admin') {
      productIds = await Product.find().distinct('_id');
    } else {
      const profile = await Entrepreneur.findOne({ user: req.user._id });
      if (!profile) return res.json([]);
      productIds = await Product.find({ entrepreneur: profile._id }).distinct('_id');
    }
    const orders = await Order.find({ 'orderItems.product': { $in: productIds } })
      .populate('customer', 'fullName email phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Returns true if the user may manage (update status of) this order.
const canManageOrder = async (user, order) => {
  if (user.role === 'Admin') return true;
  const profile = await Entrepreneur.findOne({ user: user._id });
  if (!profile) return false;
  const productIds = order.orderItems.map((i) => i.product);
  const owned = await Product.exists({ _id: { $in: productIds }, entrepreneur: profile._id });
  return !!owned;
};

// @desc    Update order status (entrepreneur who owns items, or admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Entrepreneur|Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (!(await canManageOrder(req.user, order))) {
      return res.status(403).json({ message: 'Not authorized to update this order' });
    }

    order.status = status;
    if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }
    if (status === 'Cancelled') order.cancelledAt = new Date();
    order.statusHistory.push({ status, at: new Date(), note });

    const updated = await order.save();
    await createNotification(order.customer, `Order ${status.toLowerCase()}`, `Your order ${order._id.toString().slice(-6)} is now ${status}.`, 'order');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel an order (customer who owns it), restoring stock
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.customer.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }
    if (!['Pending', 'Processing'].includes(order.status)) {
      return res.status(400).json({ message: `Cannot cancel an order that is already ${order.status}` });
    }

    order.status = 'Cancelled';
    order.cancelledAt = new Date();
    order.statusHistory.push({ status: 'Cancelled', at: new Date(), note: 'Cancelled by customer' });
    const updated = await order.save();

    // Restore the stock that was reserved at order time.
    for (const item of order.orderItems) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addOrderItems,
  getOrderById,
  getMyOrders,
  getEntrepreneurOrders,
  updateOrderStatus,
  cancelOrder,
};
