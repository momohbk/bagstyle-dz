const express = require('express');
const {
  getProducts, getProductById, getRelatedProducts,
  getFlashSales, createProduct, updateProduct, deleteProduct, getLowStockProducts
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.get('/', getProducts);
router.get('/flash-sales', getFlashSales);
router.get('/low-stock', protect, admin, getLowStockProducts);
router.get('/:id', getProductById);
router.get('/:id/related', getRelatedProducts);
router.post('/', protect, admin, createProduct);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

module.exports = router;
