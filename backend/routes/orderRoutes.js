const express = require('express');
const {
  createOrder, getUserOrders, getOrderById, getOrderByNumber,
  getAllOrders, updateOrderStatus, updateOrderTracking, createStripeSession,
  createHybridPaymentSession, getSalesReport
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.post('/', protect, createOrder);
router.post('/create-stripe-session', protect, createStripeSession);
router.post('/create-hybrid-session', protect, createHybridPaymentSession);
router.get('/', protect, getUserOrders);
router.get('/admin', protect, admin, getAllOrders);
router.get('/sales-report', protect, admin, getSalesReport);
router.get('/tracking/:number', getOrderByNumber);
router.get('/:id', protect, getOrderById);
router.put('/:id/status', protect, admin, updateOrderStatus);
router.put('/:id/tracking', protect, admin, updateOrderTracking);

module.exports = router;
