const Wilaya = require('../models/Wilaya');

const getWilayas = async (req, res) => {
  const wilayas = await Wilaya.find({ isActive: true }).sort({ name: 1 });
  res.json(wilayas);
};

const getWilayaById = async (req, res) => {
  const wilaya = await Wilaya.findById(req.params.id);
  if (wilaya) res.json(wilaya);
  else res.status(404).json({ message: 'Wilaya not found' });
};

const updateWilaya = async (req, res) => {
  const wilaya = await Wilaya.findById(req.params.id);
  if (wilaya) {
    Object.assign(wilaya, req.body);
    const updated = await wilaya.save();
    res.json(updated);
  } else {
    res.status(404).json({ message: 'Wilaya not found' });
  }
};

const createWilaya = async (req, res) => {
  const wilaya = await Wilaya.create(req.body);
  res.status(201).json(wilaya);
};

const deleteWilaya = async (req, res) => {
  const wilaya = await Wilaya.findById(req.params.id);
  if (wilaya) {
    wilaya.isActive = false;
    await wilaya.save();
    res.json({ message: 'Wilaya deactivated' });
  } else {
    res.status(404).json({ message: 'Wilaya not found' });
  }
};

const getDeliveryFee = async (req, res) => {
  const { wilaya } = req.query;
  if (!wilaya) return res.status(400).json({ message: 'Wilaya is required' });
  const wilayaData = await Wilaya.findOne({ name: wilaya, isActive: true });
  if (!wilayaData) return res.status(404).json({ message: 'Wilaya not found' });
  res.json({ fee: wilayaData.deliveryFee, zone: wilayaData.zone, days: wilayaData.deliveryDays });
};

module.exports = { getWilayas, getWilayaById, updateWilaya, createWilaya, deleteWilaya, getDeliveryFee };
