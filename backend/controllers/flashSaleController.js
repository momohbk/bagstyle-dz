const FlashSale = require('../models/FlashSale');
const Product = require('../models/Product');

const getFlashSales = async (req, res) => {
  const sales = await FlashSale.find({ isActive: true })
    .populate('product', 'name price images')
    .sort({ endDate: 1 });
  res.json(sales);
};

const createFlashSale = async (req, res) => {
  const { product, discountPercent, startDate, endDate } = req.body;
  const sale = await FlashSale.create({ product, discountPercent, startDate, endDate });
  await Product.findByIdAndUpdate(product, {
    flashSaleActive: true,
    flashSaleDiscount: discountPercent,
    flashSaleEnd: endDate
  });
  res.status(201).json(sale);
};

const updateFlashSale = async (req, res) => {
  const sale = await FlashSale.findById(req.params.id);
  if (!sale) return res.status(404).json({ message: 'Flash sale not found' });
  Object.assign(sale, req.body);
  await sale.save();
  if (sale.product) {
    await Product.findByIdAndUpdate(sale.product, {
      flashSaleActive: sale.isActive,
      flashSaleDiscount: sale.discountPercent,
      flashSaleEnd: sale.endDate
    });
  }
  res.json(sale);
};

const deleteFlashSale = async (req, res) => {
  const sale = await FlashSale.findById(req.params.id);
  if (sale && sale.product) {
    await Product.findByIdAndUpdate(sale.product, {
      flashSaleActive: false,
      flashSaleDiscount: 0,
      flashSaleEnd: null
    });
  }
  await FlashSale.findByIdAndDelete(req.params.id);
  res.json({ message: 'Flash sale deleted' });
};

module.exports = { getFlashSales, createFlashSale, updateFlashSale, deleteFlashSale };
