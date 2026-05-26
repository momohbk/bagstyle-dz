const express = require('express');
const { getProductReviews, createReview, deleteReview } = require('../controllers/reviewController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, createReview);
router.delete('/:id', protect, admin, deleteReview);

module.exports = router;
