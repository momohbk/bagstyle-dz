const mongoose = require('mongoose');

const flashSaleSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  discountPercent: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  maxQuantity: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('FlashSale', flashSaleSchema);
