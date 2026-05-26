const express = require('express');
const { getFlashSales, createFlashSale, updateFlashSale, deleteFlashSale } = require('../controllers/flashSaleController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.get('/', getFlashSales);
router.post('/', protect, admin, createFlashSale);
router.put('/:id', protect, admin, updateFlashSale);
router.delete('/:id', protect, admin, deleteFlashSale);

module.exports = router;
