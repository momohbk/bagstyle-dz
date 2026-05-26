const Product = require('../models/Product');
const Review = require('../models/Review');

const getProducts = async (req, res) => {
  const { category, search, featured, flashSale, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;
  const query = { isActive: true };

  if (category) query.category = category;
  if (search) query.name = { $regex: search, $options: 'i' };
  if (featured === 'true') query.featured = true;
  if (flashSale === 'true') query.flashSaleActive = true;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  else if (sort === 'price_desc') sortOption = { price: -1 };
  else if (sort === 'rating') sortOption = { ratingsAverage: -1 };
  else if (sort === 'sales') sortOption = { salesCount: -1 };
  else if (sort === 'newest') sortOption = { createdAt: -1 };

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .populate('category', 'name nameAr nameFr')
    .sort(sortOption)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
};

const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name nameAr nameFr');
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

const getRelatedProducts = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true
  }).limit(6).populate('category', 'name nameAr nameFr');
  res.json(related);
};

const getFlashSales = async (req, res) => {
  const products = await Product.find({
    flashSaleActive: true,
    flashSaleEnd: { $gt: new Date() },
    isActive: true
  }).populate('category', 'name nameAr nameFr');
  res.json(products);
};

const createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
};

const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    Object.assign(product, req.body);
    const updated = await product.save();
    res.json(updated);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    product.isActive = false;
    await product.save();
    res.json({ message: 'Product deactivated' });
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

const getLowStockProducts = async (req, res) => {
  const threshold = req.query.threshold || 5;
  const products = await Product.find({
    stock: { $lt: Number(threshold) },
    isActive: true
  }).populate('category', 'name');
  res.json(products);
};

module.exports = { getProducts, getProductById, getRelatedProducts, getFlashSales, createProduct, updateProduct, deleteProduct, getLowStockProducts };
