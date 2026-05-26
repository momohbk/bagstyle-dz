const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameAr: { type: String, default: '' },
  nameFr: { type: String, default: '' },
  description: { type: String, default: '' },
  descriptionAr: { type: String, default: '' },
  descriptionFr: { type: String, default: '' },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  price: { type: Number, required: true },
  discountPercent: { type: Number, default: 0 },
  images: [{ type: String }],
  variants: [{
    name: { type: String },
    nameAr: { type: String },
    nameFr: { type: String },
    price: { type: Number },
    stock: { type: Number, default: 0 },
    sku: { type: String }
  }],
  stock: { type: Number, default: 0, required: true },
  lowStockThreshold: { type: Number, default: 5 },
  featured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  flashSaleActive: { type: Boolean, default: false },
  flashSaleDiscount: { type: Number, default: 0 },
  flashSaleEnd: { type: Date },
  bulkDiscount: { type: Boolean, default: false },
  bulkDiscountQty: { type: Number, default: 5 },
  bulkDiscountPercent: { type: Number, default: 5 },
  ratingsAverage: { type: Number, default: 0 },
  ratingsCount: { type: Number, default: 0 },
  salesCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
