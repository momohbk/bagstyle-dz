const Loyalty = require('../models/Loyalty');
const User = require('../models/User');

const getLoyalty = async (req, res) => {
  let loyalty = await Loyalty.findOne({ user: req.user._id });
  if (!loyalty) {
    loyalty = await Loyalty.create({ user: req.user._id });
  }
  res.json(loyalty);
};

const getLoyaltySettings = async (req, res) => {
  const loyalty = await Loyalty.findOne({ user: req.user._id });
  res.json(loyalty?.settings || { pointsPerDZD: 1, redemptionRate: 100, pointsRequired: 100, discountValue: 100 });
};

const updateLoyaltySettings = async (req, res) => {
  let loyalty = await Loyalty.findOne();
  if (!loyalty) {
    loyalty = await Loyalty.create({ user: req.user._id || null });
  }
  loyalty.settings = { ...loyalty.settings, ...req.body };
  await loyalty.save();
  res.json(loyalty.settings);
};

module.exports = { getLoyalty, getLoyaltySettings, updateLoyaltySettings };
