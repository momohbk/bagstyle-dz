const mongoose = require('mongoose');

const wilayaSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameAr: { type: String, default: '' },
  nameFr: { type: String, default: '' },
  zone: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  deliveryFee: { type: Number, required: true },
  deliveryDays: { type: String, default: '3-5' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Wilaya', wilayaSchema);
