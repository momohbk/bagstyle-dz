const FAQ = require('../models/FAQ');

const getFAQs = async (req, res) => {
  const { category } = req.query;
  const query = { isActive: true };
  if (category) query.category = category;
  const faqs = await FAQ.find(query).sort({ order: 1 });
  res.json(faqs);
};

const createFAQ = async (req, res) => {
  const faq = await FAQ.create(req.body);
  res.status(201).json(faq);
};

const updateFAQ = async (req, res) => {
  const faq = await FAQ.findById(req.params.id);
  if (faq) {
    Object.assign(faq, req.body);
    const updated = await faq.save();
    res.json(updated);
  } else {
    res.status(404).json({ message: 'FAQ not found' });
  }
};

const deleteFAQ = async (req, res) => {
  await FAQ.findByIdAndDelete(req.params.id);
  res.json({ message: 'FAQ deleted' });
};

module.exports = { getFAQs, createFAQ, updateFAQ, deleteFAQ };
