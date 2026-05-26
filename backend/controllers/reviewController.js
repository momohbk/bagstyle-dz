const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

const getProductReviews = async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isActive: true })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
};

const createReview = async (req, res) => {
  const { rating, comment, images } = req.body;
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const existing = await Review.findOne({ user: req.user._id, product: req.params.productId });
  if (existing) return res.status(400).json({ message: 'Already reviewed this product' });

  const hasOrdered = await Order.findOne({
    user: req.user._id,
    'items.product': req.params.productId,
    status: 'delivered'
  });

  const review = await Review.create({
    user: req.user._id,
    product: req.params.productId,
    rating,
    comment,
    images,
    verifiedPurchase: !!hasOrdered
  });

  const reviews = await Review.find({ product: req.params.productId, isActive: true });
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  product.ratingsAverage = Math.round(avg * 10) / 10;
  product.ratingsCount = reviews.length;
  await product.save();

  res.status(201).json(review);
};

const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  review.isActive = false;
  await review.save();
  res.json({ message: 'Review removed' });
};

module.exports = { getProductReviews, createReview, deleteReview };
