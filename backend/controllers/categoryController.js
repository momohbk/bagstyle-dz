const Category = require('../models/Category');

const getCategories = async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ order: 1 });
  res.json(categories);
};

const createCategory = async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json(category);
};

const updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (category) {
    Object.assign(category, req.body);
    const updated = await category.save();
    res.json(updated);
  } else {
    res.status(404).json({ message: 'Category not found' });
  }
};

const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (category) {
    category.isActive = false;
    await category.save();
    res.json({ message: 'Category deactivated' });
  } else {
    res.status(404).json({ message: 'Category not found' });
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
