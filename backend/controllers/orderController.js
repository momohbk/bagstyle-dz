const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const generateOrderNumber = require('../utils/generateOrderNumber');
const { sendOrderConfirmation } = require('../utils/email');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod, notes, wilaya, deliveryFee } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'No order items' });
  }

  let subtotal = 0;
  const orderItems = [];
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    let price = product.price;
    if (item.variantName && product.variants.length > 0) {
      const variant = product.variants.find(v => v.name === item.variantName);
      if (variant && variant.price) price = variant.price;
    }
    if (product.flashSaleActive && product.flashSaleDiscount > 0) {
      price = price * (1 - product.flashSaleDiscount / 100);
    } else if (product.discountPercent > 0) {
      price = price * (1 - product.discountPercent / 100);
    }
    if (item.quantity >= (product.bulkDiscountQty || 5) && product.bulkDiscount) {
      price = price * (1 - (product.bulkDiscountPercent || 5) / 100);
    }
    subtotal += price * item.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0] || '',
      price,
      quantity: item.quantity,
      variantName: item.variantName || ''
    });
    product.stock -= item.quantity;
    product.salesCount += item.quantity;
    await product.save();
  }

  const orderNumber = generateOrderNumber();
  const total = subtotal + (deliveryFee || 0);

  const order = await Order.create({
    user: req.user._id,
    orderNumber,
    items: orderItems,
    subtotal,
    deliveryFee: deliveryFee || 0,
    total,
    paymentMethod,
    shippingAddress,
    notes,
    wilaya
  });

  await sendOrderConfirmation(order, req.user);
  res.status(201).json(order);
};

const getUserOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (order && (order.user._id.toString() === req.user._id.toString() || req.user.role === 'admin')) {
    res.json(order);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
};

const getOrderByNumber = async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.number }).populate('user', 'name');
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
};

const getAllOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
};

const updateOrderStatus = async (req, res) => {
  const { status, trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  order.status = status || order.status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === 'delivered') {
    order.isPaid = true;
    order.deliveredAt = new Date();
    order.paymentStatus = 'paid';
  }
  if (status === 'cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, salesCount: -item.quantity }
      });
    }
  }
  const updated = await order.save();
  res.json(updated);
};

const createStripeSession = async (req, res) => {
  const { items, shippingAddress, paymentMethod, notes, wilaya, deliveryFee } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'No order items' });
  }

  let subtotal = 0;
  const lineItems = [];
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    let price = product.price;
    if (product.discountPercent > 0) price = price * (1 - product.discountPercent / 100);
    subtotal += price * item.quantity;
    lineItems.push({
      price_data: {
        currency: 'dzd',
        product_data: { name: product.name },
        unit_amount: Math.round(price * 100),
      },
      quantity: item.quantity,
    });
  }
  if (deliveryFee > 0) {
    lineItems.push({
      price_data: {
        currency: 'dzd',
        product_data: { name: 'Delivery Fee' },
        unit_amount: Math.round(deliveryFee * 100),
      },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: lineItems,
    mode: 'payment',
    success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/order-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/checkout`,
    metadata: { userId: req.user._id.toString(), wilaya, deliveryFee: deliveryFee.toString() }
  });

  res.json({ url: session.url, sessionId: session.id });
};

const createHybridPaymentSession = async (req, res) => {
  const { items, shippingAddress, notes, wilaya, deliveryFee, depositAmount } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'No order items' });
  }

  let subtotal = 0;
  const lineItems = [];
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    let price = product.price;
    if (product.discountPercent > 0) price = price * (1 - product.discountPercent / 100);
    subtotal += price * item.quantity;
  }

  const total = subtotal + (deliveryFee || 0);
  const deposit = depositAmount || total * 0.3;

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'dzd',
        product_data: { name: 'Deposit (30%)' },
        unit_amount: Math.round(deposit * 100),
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/order-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/checkout`,
    metadata: { userId: req.user._id.toString(), wilaya, deliveryFee, isHybrid: 'true', total: total.toString() }
  });

  res.json({ url: session.url, sessionId: session.id });
};

const getSalesReport = async (req, res) => {
  const { startDate, endDate } = req.query;
  const query = { status: { $ne: 'cancelled' } };
  if (startDate) query.createdAt = { $gte: new Date(startDate) };
  if (endDate) {
    query.createdAt = query.createdAt || {};
    query.createdAt.$lte = new Date(endDate);
  }

  const orders = await Order.find(query);
  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;
  const totalItems = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);

  res.json({ totalSales, totalOrders, totalItems, orders });
};

const updateOrderTracking = async (req, res) => {
  const { trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.trackingNumber = trackingNumber;
  const updated = await order.save();
  res.json(updated);
};

module.exports = { createOrder, getUserOrders, getOrderById, getOrderByNumber, getAllOrders, updateOrderStatus, updateOrderTracking, createStripeSession, createHybridPaymentSession, getSalesReport };
