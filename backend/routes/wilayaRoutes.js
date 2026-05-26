const express = require('express');
const { getWilayas, getWilayaById, updateWilaya, createWilaya, deleteWilaya, getDeliveryFee } = require('../controllers/wilayaController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.get('/', getWilayas);
router.get('/delivery-fee', getDeliveryFee);
router.get('/:id', getWilayaById);
router.post('/', protect, admin, createWilaya);
router.put('/:id', protect, admin, updateWilaya);
router.delete('/:id', protect, admin, deleteWilaya);

module.exports = router;
