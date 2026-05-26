const mongoose = require('mongoose');

const loyaltyTransactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['earn', 'redeem'], required: true },
  points: { type: Number, required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  description: { type: String }
}, { timestamps: true });

const loyaltySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  points: { type: Number, default: 0 },
  lifetimePoints: { type: Number, default: 0 },
  transactions: [loyaltyTransactionSchema],
  settings: {
    pointsPerDZD: { type: Number, default: 1 },
    redemptionRate: { type: Number, default: 100 },
    pointsRequired: { type: Number, default: 100 },
    discountValue: { type: Number, default: 100 }
  }
}, { timestamps: true });

module.exports = mongoose.model('Loyalty', loyaltySchema);
