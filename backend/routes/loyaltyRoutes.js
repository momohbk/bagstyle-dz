const express = require('express');
const { getLoyalty, getLoyaltySettings, updateLoyaltySettings } = require('../controllers/loyaltyController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, getLoyalty);
router.get('/settings', protect, getLoyaltySettings);
router.put('/settings', protect, admin, updateLoyaltySettings);

module.exports = router;
