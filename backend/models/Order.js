const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String },
  image: { type: String },
  price: { type: Number },
  quantity: { type: Number },
  variantName: { type: String, default: '' }
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderNumber: { type: String, required: true, unique: true },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cod', 'card', 'bank_transfer', 'hybrid'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'partial', 'failed', 'refunded'],
    default: 'pending'
  },
  paidAmount: { type: Number, default: 0 },
  trackingNumber: { type: String, default: '' },
  shippingAddress: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    wilaya: { type: String, required: true },
    commune: { type: String, required: true },
    address: { type: String, required: true }
  },
  wilaya: { type: String },
  notes: { type: String },
  couponCode: { type: String },
  couponDiscount: { type: Number, default: 0 },
  loyaltyPointsUsed: { type: Number, default: 0 },
  loyaltyDiscount: { type: Number, default: 0 },
  isPaid: { type: Boolean, default: false },
  paidAt: { type: Date },
  deliveredAt: { type: Date },
  stripeSessionId: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
