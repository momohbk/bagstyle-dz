const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['delivery', 'warranty', 'terms', 'general'],
    required: true
  },
  question: { type: String, required: true },
  questionAr: { type: String, default: '' },
  questionFr: { type: String, default: '' },
  answer: { type: String, required: true },
  answerAr: { type: String, default: '' },
  answerFr: { type: String, default: '' },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('FAQ', faqSchema);
