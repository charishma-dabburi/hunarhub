const Order = require('../models/Order');
const Product = require('../models/Product');
const Entrepreneur = require('../models/Entrepreneur');
const { createNotification } = require('./notificationController');
const { sendEmail, templates } = require('../utils/mailer');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, totalPrice } = req.body;

    if (orderItems && orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    } else {
      const order = new Order({
        orderItems,
        customer: req.user._id,
        shippingAddress,
        paymentMethod,
        totalPrice,
        statusHistory: [{ status: 'Pending' }]
      });

      const createdOrder = await order.save();

      // Notify the entrepreneur(s) whose products were ordered. Batched into
      // a single query for all items in the order (not one query per item),
      // so this stays O(1) round trips regardless of order size.
      try {
        const productIds = [...new Set(orderItems.map((i) => i.product))];
        const products = await Product.find({ _id: { $in: productIds } }).select('entrepreneur name');
        const entrepreneurIds = [...new Set(products.map((p) => String(p.entrepreneur)))];
        if (entrepreneurIds.length) {
          const entrepreneurs = await Entrepreneur.find({ _id: { $in: entrepreneurIds } }).select('user');
          await Promise.all(
            entrepreneurs.map((ent) =>
              createNotification(
                ent.user,
                'New Order Received',
                `You have a new order (#${String(createdOrder._id).slice(-8)}) for ${orderItems.length} item${orderItems.length === 1 ? '' : 's'}.`,
                'order'
              )
            )
          );
        }
      } catch (notifyError) {
        // Never fail order creation over a notification issue.
        console.error('Order notification error:', notifyError.message);
      }

      sendEmail({
        to: req.user.email,
        subject: `Order Confirmed — #${String(createdOrder._id).slice(-8)}`,
        html: templates.orderConfirmation(req.user.fullName, createdOrder)
      }).catch(() => {});

      res.status(201).json(createdOrder);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'fullName email');

    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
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

// @desc    Update an order's status (adds a real, timestamped entry to
//          statusHistory rather than just overwriting the current status)
// @route   PUT /api/orders/:id/status
// @access  Private/Entrepreneur (must own a product in the order) or Admin
const ALLOWED_STATUSES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}` });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (req.user.role !== 'Admin') {
      // Entrepreneurs may only update orders containing at least one of
      // their own products.
      const entrepreneurProfile = await Entrepreneur.findOne({ user: req.user._id }).select('_id');
      const productIds = order.orderItems.map((i) => i.product);
      const ownedCount = entrepreneurProfile
        ? await Product.countDocuments({ _id: { $in: productIds }, entrepreneur: entrepreneurProfile._id })
        : 0;
      if (!ownedCount) {
        return res.status(403).json({ message: 'Not authorized to update this order' });
      }
    }

    order.status = status;
    order.statusHistory.push({ status });
    if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }
    const updatedOrder = await order.save();

    try {
      if (status === 'Delivered') {
        await createNotification(
          order.customer,
          'Order Delivered',
          `Your order (#${String(order._id).slice(-8)}) has been delivered. We hope you love it!`,
          'order'
        );
      } else {
        await createNotification(
          order.customer,
          'Order Update',
          `Your order (#${String(order._id).slice(-8)}) is now ${status}.`,
          'order'
        );
      }
    } catch (notifyError) {
      console.error('Order status notification error:', notifyError.message);
    }

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addOrderItems, getOrderById, getMyOrders, updateOrderStatus };
