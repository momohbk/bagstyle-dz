const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Wilaya = require('../models/Wilaya');
const Order = require('../models/Order');
const Review = require('../models/Review');
const FAQ = require('../models/FAQ');
const Wishlist = require('../models/Wishlist');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const wilayas = [
  { name: 'Adrar', nameAr: 'أدرار', zone: 'D', deliveryFee: 600, deliveryDays: '5-7' },
  { name: 'Chlef', nameAr: 'الشلف', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Laghouat', nameAr: 'الأغواط', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: 'Oum El Bouaghi', nameAr: 'أم البواقي', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Batna', nameAr: 'باتنة', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Béjaïa', nameAr: 'بجاية', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Biskra', nameAr: 'بسكرة', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: 'Béchar', nameAr: 'بشار', zone: 'D', deliveryFee: 600, deliveryDays: '5-7' },
  { name: 'Blida', nameAr: 'البليدة', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'Bouira', nameAr: 'البويرة', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Tamanrasset', nameAr: 'تمنراست', zone: 'D', deliveryFee: 700, deliveryDays: '5-7' },
  { name: 'Tébessa', nameAr: 'تبسة', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Tlemcen', nameAr: 'تلمسان', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Tiaret', nameAr: 'تيارت', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Tizi Ouzou', nameAr: 'تيزي وزو', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'Algiers', nameAr: 'الجزائر', zone: 'A', deliveryFee: 200, deliveryDays: '1-2' },
  { name: 'Djelfa', nameAr: 'الجلفة', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: 'Jijel', nameAr: 'جيجل', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Sétif', nameAr: 'سطيف', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'Saïda', nameAr: 'سعيدة', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Skikda', nameAr: 'سكيكدة', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Sidi Bel Abbès', nameAr: 'سيدي بلعباس', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Annaba', nameAr: 'عنابة', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'Guelma', nameAr: 'قالمة', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Constantine', nameAr: 'قسنطينة', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'Médéa', nameAr: 'المدية', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Mostaganem', nameAr: 'مستغانم', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: "M'Sila", nameAr: 'المسيلة', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Mascara', nameAr: 'معسكر', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Ouargla', nameAr: 'ورقلة', zone: 'D', deliveryFee: 600, deliveryDays: '5-7' },
  { name: 'Oran', nameAr: 'وهران', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'El Bayadh', nameAr: 'البيض', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: 'Illizi', nameAr: 'إليزي', zone: 'D', deliveryFee: 700, deliveryDays: '5-7' },
  { name: 'Bordj Bou Arréridj', nameAr: 'برج بوعريريج', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Boumerdès', nameAr: 'بومرداس', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'El Tarf', nameAr: 'الطارف', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Tindouf', nameAr: 'تندوف', zone: 'D', deliveryFee: 700, deliveryDays: '5-7' },
  { name: 'Tissemsilt', nameAr: 'تسمسيلت', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'El Oued', nameAr: 'الوادي', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: 'Khenchela', nameAr: 'خنشلة', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Souk Ahras', nameAr: 'سوق أهراس', zone: 'C', deliveryFee: 400, deliveryDays: '3-5' },
  { name: 'Tipaza', nameAr: 'تيبازة', zone: 'B', deliveryFee: 250, deliveryDays: '2-3' },
  { name: 'Mila', nameAr: 'ميلة', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Aïn Defla', nameAr: 'عين الدفلى', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Naâma', nameAr: 'النعامة', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: 'Aïn Témouchent', nameAr: 'عين تموشنت', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: 'Ghardaïa', nameAr: 'غرداية', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: 'Relizane', nameAr: 'غليزان', zone: 'C', deliveryFee: 350, deliveryDays: '3-5' },
  { name: "Timimoun", nameAr: 'تيميمون', zone: 'D', deliveryFee: 700, deliveryDays: '5-7' },
  { name: "Bordj Badji Mokhtar", nameAr: 'برج باجي مختار', zone: 'D', deliveryFee: 800, deliveryDays: '5-7' },
  { name: "Ouled Djellal", nameAr: 'أولاد جلال', zone: 'D', deliveryFee: 600, deliveryDays: '5-7' },
  { name: "Béni Abbès", nameAr: 'بني عباس', zone: 'D', deliveryFee: 600, deliveryDays: '5-7' },
  { name: "In Salah", nameAr: 'عين صالح', zone: 'D', deliveryFee: 700, deliveryDays: '5-7' },
  { name: "In Guezzam", nameAr: 'عين قزام', zone: 'D', deliveryFee: 800, deliveryDays: '5-7' },
  { name: "Touggourt", nameAr: 'تقرت', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: "Djanet", nameAr: 'جانت', zone: 'D', deliveryFee: 800, deliveryDays: '5-7' },
  { name: "El M'Ghair", nameAr: 'المغير', zone: 'D', deliveryFee: 500, deliveryDays: '5-7' },
  { name: "El Meniaa", nameAr: 'المنيعة', zone: 'D', deliveryFee: 600, deliveryDays: '5-7' }
];

const categories = [
  { name: 'Tops', nameAr: 'القمصان', nameFr: 'Tops', slug: 'tops', order: 1 },
  { name: 'Dresses', nameAr: 'الفساتين', nameFr: 'Robes', slug: 'dresses', order: 2 },
  { name: 'Pants', nameAr: 'البناطيل', nameFr: 'Pantalons', slug: 'pants', order: 3 },
  { name: 'Jackets', nameAr: 'الجواكت', nameFr: 'Vestes', slug: 'jackets', order: 4 },
  { name: 'Bags', nameAr: 'الحقائب', nameFr: 'Sacs', slug: 'bags', order: 5 },
  { name: 'Shoes', nameAr: 'الأحذية', nameFr: 'Chaussures', slug: 'shoes', order: 6 },
  { name: 'Accessories', nameAr: 'الإكسسوارات', nameFr: 'Accessoires', slug: 'accessories', order: 7 },
  { name: 'Sportswear', nameAr: 'الملابس الرياضية', nameFr: 'Sportswear', slug: 'sportswear', order: 8 },
  { name: 'Traditional', nameAr: 'الملابس التقليدية', nameFr: 'Traditionnel', slug: 'traditional', order: 9 },
  { name: 'Sets', nameAr: 'الطواقم', nameFr: 'Ensembles', slug: 'sets', order: 10 },
  { name: 'Outerwear', nameAr: 'المعاطف', nameFr: 'Manteaux', slug: 'outerwear', order: 11 },
  { name: 'Knitwear', nameAr: 'التريكو', nameFr: 'Tricots', slug: 'knitwear', order: 12 }
];

const productsData = [
  {
    name: 'Elegant Printed Maxi Dress', nameAr: 'فستان ماكسي مطبوع أنيق', nameFr: 'Robe maxi imprimée élégante',
    description: 'Beautiful flowy maxi dress with floral print, perfect for casual or semi-formal occasions. Made from lightweight breathable fabric.',
    descriptionAr: 'فستان ماكسي انسيابي جميل بطباعة زهور، مثالي للمناسبات العادية أو شبه الرسمية. مصنوع من قماش خفيف قابل للتنفس.',
    descriptionFr: 'Magnifique robe maxi fluide à imprimé floral, parfaite pour les occasions décontractées ou semi-formelles.',
    categorySlug: 'dresses', price: 4500, discountPercent: 15, stock: 30,
    images: ['/images/maxi-dress.jpg'], featured: true, flashSaleActive: true, flashSaleDiscount: 20, flashSaleEnd: new Date(Date.now() + 86400000 * 3),
    variants: [{ name: 'Blue Floral', nameAr: 'أزهار زرقاء', nameFr: 'Fleurs bleues', price: 4500, stock: 15, sku: 'MAXI-BLF' }, { name: 'Red Floral', nameAr: 'أزهار حمراء', nameFr: 'Fleurs rouges', price: 4500, stock: 10, sku: 'MAXI-RDF' }, { name: 'Yellow Floral', nameAr: 'أزهار صفراء', nameFr: 'Fleurs jaunes', price: 4700, stock: 5, sku: 'MAXI-YLF' }]
  },
  {
    name: 'Classic White Button-Up Blouse', nameAr: 'بلوزة بيضاء كلاسيكية بأزرار', nameFr: 'Chemisier blanc classique à boutons',
    description: 'Timeless white blouse with French cuffs and pearl buttons. Versatile piece for work or casual wear.',
    categorySlug: 'tops', price: 2800, discountPercent: 10, stock: 50,
    images: ['/images/white-blouse.jpg'], featured: true,
    variants: [{ name: 'White', nameAr: 'أبيض', nameFr: 'Blanc', price: 2800, stock: 30, sku: 'BL-WHT' }, { name: 'Ivory', nameAr: 'عاجي', nameFr: 'Ivoire', price: 2800, stock: 20, sku: 'BL-IVR' }]
  },
  {
    name: 'Slim Fit Denim Jeans', nameAr: 'جينز ضيق بقصة ضيقة', nameFr: 'Jean slim fit',
    description: 'Modern slim fit jeans with stretch denim fabric. Features classic 5-pocket design and mid-rise waist.',
    categorySlug: 'pants', price: 3500, discountPercent: 5, stock: 25,
    images: ['/images/slim-jeans.jpg'], featured: true
  },
  {
    name: 'Leather Crossbody Bag', nameAr: 'حقيبة كروس بودي جلدية', nameFr: 'Sac bandoulière en cuir',
    description: 'Genuine leather crossbody bag with adjustable strap, multiple compartments, and gold-tone hardware.',
    categorySlug: 'bags', price: 6500, discountPercent: 10, stock: 40,
    images: ['/images/crossbody-bag.jpg'],
    variants: [{ name: 'Black', nameAr: 'أسود', nameFr: 'Noir', price: 6500, stock: 25, sku: 'BAG-BLK' }, { name: 'Brown', nameAr: 'بني', nameFr: 'Marron', price: 6500, stock: 15, sku: 'BAG-BRN' }]
  },
  {
    name: 'Casual Canvas Sneakers', nameAr: 'حذاء رياضي كانفاس كاجوال', nameFr: 'Baskets en toile décontractées',
    description: 'Comfortable canvas sneakers with cushioned insole and rubber sole. Perfect for everyday wear.',
    categorySlug: 'shoes', price: 3800, discountPercent: 0, stock: 60,
    images: ['/images/sneakers.jpg'],
    variants: [
      { name: 'White', nameAr: 'أبيض', nameFr: 'Blanc', price: 3800, stock: 20, sku: 'SNK-WHT' },
      { name: 'Black', nameAr: 'أسود', nameFr: 'Noir', price: 3800, stock: 15, sku: 'SNK-BLK' },
      { name: 'Navy', nameAr: 'كحلي', nameFr: 'Bleu marine', price: 3800, stock: 10, sku: 'SNK-NAV' },
      { name: 'Beige', nameAr: 'بيج', nameFr: 'Beige', price: 3800, stock: 15, sku: 'SNK-BGE' }
    ]
  },
  {
    name: 'Gold Hoop Earrings Set', nameAr: 'طقم أقراط دائرية ذهبية', nameFr: 'Lot de boucles d\'oreilles cercles en or',
    description: 'Elegant gold-plated hoop earrings in 3 sizes. Hypoallergenic and nickel-free.',
    categorySlug: 'accessories', price: 1500, discountPercent: 0, stock: 100,
    images: ['/images/hoop-earrings.jpg']
  },
  {
    name: 'Denim Jacket with Patches', nameAr: 'جاكيت دينم مع رقاعات', nameFr: 'Veste en jean avec patches',
    description: 'Stylish denim jacket with embroidered patches, oversized fit, and vintage wash.',
    categorySlug: 'jackets', price: 5500, discountPercent: 20, stock: 15,
    images: ['/images/denim-jacket.jpg'], featured: true
  },
  {
    name: 'High-Waist Active Leggings', nameAr: 'بنطلون رياضي عالي الخصر', nameFr: 'Legging sport taille haute',
    description: 'Moisture-wicking high-waist leggings with 4-way stretch. Ideal for yoga, gym, or casual wear.',
    categorySlug: 'sportswear', price: 2500, discountPercent: 10, stock: 20,
    images: ['/images/leggings.jpg'],
    variants: [{ name: 'Black', nameAr: 'أسود', nameFr: 'Noir', price: 2500, stock: 12, sku: 'LEG-BLK' }, { name: 'Navy', nameAr: 'كحلي', nameFr: 'Bleu marine', price: 2500, stock: 8, sku: 'LEG-NAV' }]
  },
  {
    name: 'Traditional Karakou Set', nameAr: 'طقم كاراكو تقليدي', nameFr: 'Ensemble Karakou traditionnel',
    description: 'Beautiful traditional Algerian Karakou set with velvet jacket and matching trousers. Gold embroidery details.',
    categorySlug: 'traditional', price: 12000, discountPercent: 15, stock: 8,
    images: ['/images/karakou.jpg'], featured: true
  },
  {
    name: 'Cashmere Blend Cardigan', nameAr: 'كارديغان بمزيج الكشمير', nameFr: 'Cardigan en maille cachemire',
    description: 'Luxurious cashmere blend cardigan with pearl buttons and ribbed cuffs. Perfect layering piece.',
    categorySlug: 'knitwear', price: 4200, discountPercent: 5, stock: 28,
    images: ['/images/cardigan.jpg']
  },
  {
    name: 'Silk Scarf Print', nameAr: 'وشاح حريري مطبوع', nameFr: 'Foulard en soie imprimé',
    description: 'Luxurious silk scarf with geometric print. Can be worn as neck scarf, headband, or bag accessory.',
    categorySlug: 'accessories', price: 2200, discountPercent: 0, stock: 45,
    images: ['/images/silk-scarf.jpg']
  },
  {
    name: 'Wide Leg Palazzo Pants', nameAr: 'بنطلون بالازو واسع', nameFr: 'Pantalon palazzo large',
    description: 'Flowing wide leg palazzo pants with elastic waistband. Lightweight fabric perfect for summer.',
    categorySlug: 'pants', price: 3200, discountPercent: 10, stock: 30,
    images: ['/images/palazzo.jpg'],
    variants: [{ name: 'Black', nameAr: 'أسود', nameFr: 'Noir', price: 3200, stock: 15, sku: 'PAL-BLK' }, { name: 'Cream', nameAr: 'كريمي', nameFr: 'Crème', price: 3200, stock: 10, sku: 'PAL-CRM' }]
  },
  {
    name: 'Leather Tote Bag', nameAr: 'حقيبة توت جلدية', nameFr: 'Sac cabas en cuir',
    description: 'Spacious genuine leather tote bag with inner zip pocket and magnetic closure. Fits laptop and daily essentials.',
    categorySlug: 'bags', price: 8500, discountPercent: 5, stock: 20,
    images: ['/images/tote-bag.jpg']
  },
  {
    name: 'Summer Floral Mini Dress', nameAr: 'فستان قصير بطبعة أزهار صيفي', nameFr: 'Robe courte fleurie d\'été',
    description: 'Charming mini dress with floral pattern, short puff sleeves, and smocked bodice.',
    categorySlug: 'dresses', price: 3500, discountPercent: 10, stock: 12,
    images: ['/images/floral-mini.jpg']
  },
  {
    name: 'Oversized Sweatshirt', nameAr: 'سويت شيرت أوفرサイズ', nameFr: 'Sweat-shirt oversize',
    description: 'Cozy oversized sweatshirt with ribbed cuffs and hem. Relaxed streetwear style.',
    categorySlug: 'sportswear', price: 3000, discountPercent: 0, stock: 18,
    images: ['/images/sweatshirt.jpg'],
    variants: [{ name: 'Grey', nameAr: 'رمادي', nameFr: 'Gris', price: 3000, stock: 10, sku: 'SWT-GRY' }, { name: 'Black', nameAr: 'أسود', nameFr: 'Noir', price: 3000, stock: 8, sku: 'SWT-BLK' }]
  },
  {
    name: 'Leather Belt with Buckle', nameAr: 'حزام جلدي مع إبزيم', nameFr: 'Ceinture en cuir avec boucle',
    description: 'Classic leather belt with polished buckle. Available in multiple widths.',
    categorySlug: 'accessories', price: 1800, discountPercent: 0, stock: 80,
    images: ['/images/leather-belt.jpg']
  },
  {
    name: 'Embroidered Caftan', nameAr: 'قفطان مطرز', nameFr: 'Caftan brodé',
    description: 'Traditional Algerian caftan with intricate gold embroidery and crystal embellishments. Perfect for special occasions.',
    categorySlug: 'traditional', price: 22000, discountPercent: 15, stock: 8,
    images: ['/images/caftan.jpg'], featured: true
  },
  {
    name: 'Cotton T-Shirt Pack (3)', nameAr: 'طقم تيشيرت قطن (3)', nameFr: 'Lot de 3 t-shirts en coton',
    description: 'Pack of 3 essential cotton t-shirts. Soft, breathable, and durable. Available in assorted colors.',
    categorySlug: 'tops', price: 2500, discountPercent: 0, stock: 100,
    images: ['/images/tshirt-pack.jpg']
  },
  {
    name: 'Wool Blend Coat', nameAr: 'معطف بمزيج الصوف', nameFr: 'Manteau en laine mélangée',
    description: 'Elegant wool blend coat with notch lapel and double-breasted closure. Perfect for winter.',
    categorySlug: 'outerwear', price: 12000, discountPercent: 5, stock: 15,
    images: ['/images/wool-coat.jpg']
  },
  {
    name: 'Matching Top & Skirt Set', nameAr: 'طقم بلوزة وتنورة متناسق', nameFr: 'Ensemble top et jupe assorti',
    description: 'Coordinated two-piece set with crop top and high-waist skirt. Made from premium satin fabric.',
    categorySlug: 'sets', price: 6000, discountPercent: 20, stock: 25,
    images: ['/images/top-skirt-set.jpg'], featured: true
  }
];

const seed = async () => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bagstyle_dz';
      await mongoose.connect(MONGO_URI);
      console.log('Connected to MongoDB');
    }

    await Promise.all([
      User.deleteMany({}), Product.deleteMany({}), Category.deleteMany({}),
      Wilaya.deleteMany({}), Order.deleteMany({}), Review.deleteMany({}),
      FAQ.deleteMany({}), Wishlist.deleteMany({})
    ]);
    console.log('Cleared existing data');

    const adminUser = await User.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'Admin123',
      role: 'admin',
      phone: '0773363151',
      address: 'Algiers, Algeria'
    });
    const customerUser = await User.create({
      name: 'Ahmed Benali',
      email: 'customer@example.com',
      password: 'Customer123',
      role: 'customer',
      phone: '0555123456',
      address: '15 Rue Didouche Mourad',
      wilaya: 'Algiers',
      commune: 'Sidi M\'hamed'
    });
    console.log('Users seeded');

    await Wilaya.insertMany(wilayas);
    console.log('Wilayas seeded');

    const categoryDocs = await Category.insertMany(categories);
    const categoryMap = {};
    categoryDocs.forEach(c => { categoryMap[c.slug] = c._id; });
    console.log('Categories seeded');

    const products = productsData.map(p => ({
      ...p,
      category: categoryMap[p.categorySlug],
      categorySlug: undefined
    }));
    const productDocs = await Product.insertMany(products);
    console.log('Products seeded');

    const order1 = await Order.create({
      user: customerUser._id,
      orderNumber: '#BS-10001',
      items: [{ product: productDocs[0]._id, name: productDocs[0].name, image: productDocs[0].images[0] || '', price: 3825, quantity: 1 }],
      subtotal: 3825, deliveryFee: 200, total: 4025,
      status: 'delivered', paymentMethod: 'cod', paymentStatus: 'paid',
      shippingAddress: { name: 'Ahmed Benali', phone: '0555123456', wilaya: 'Algiers', commune: 'Sidi M\'hamed', address: '15 Rue Didouche Mourad' },
      isPaid: true, deliveredAt: new Date(Date.now() - 86400000 * 2)
    });

    const order2 = await Order.create({
      user: customerUser._id,
      orderNumber: '#BS-10002',
      items: [
        { product: productDocs[1]._id, name: productDocs[1].name, image: productDocs[1].images[0] || '', price: 2520, quantity: 2, variantName: 'White' },
        { product: productDocs[3]._id, name: productDocs[3].name, image: productDocs[3].images[0] || '', price: 5850, quantity: 1 }
      ],
      subtotal: 8370, deliveryFee: 250, total: 8620,
      status: 'shipped', paymentMethod: 'card', paymentStatus: 'paid',
      trackingNumber: 'TRK-ALG-88234',
      shippingAddress: { name: 'Ahmed Benali', phone: '0555123456', wilaya: 'Blida', commune: 'Ouled Yaïch', address: 'Cité 200 logements' },
      isPaid: true, stripeSessionId: 'cs_test_session_1'
    });

    const order3 = await Order.create({
      user: customerUser._id,
      orderNumber: '#BS-10003',
      items: [{ product: productDocs[4]._id, name: productDocs[4].name, image: productDocs[4].images[0] || '', price: 3800, quantity: 2, variantName: 'White' }],
      subtotal: 7600, deliveryFee: 0, total: 7600,
      status: 'processing', paymentMethod: 'bank_transfer', paymentStatus: 'pending',
      shippingAddress: { name: 'Ahmed Benali', phone: '0555123456', wilaya: 'Oran', commune: 'Es Senia', address: 'Lotissement 42' }
    });

    const order4 = await Order.create({
      user: customerUser._id,
      orderNumber: '#BS-10004',
      items: [{ product: productDocs[10]._id, name: productDocs[10].name, image: productDocs[10].images[0] || '', price: 2200, quantity: 1 }],
      subtotal: 2200, deliveryFee: 250, total: 2450,
      status: 'pending', paymentMethod: 'hybrid', paymentStatus: 'partial', paidAmount: 660,
      shippingAddress: { name: 'Ahmed Benali', phone: '0555123456', wilaya: 'Constantine', commune: 'Ali Mendjeli', address: 'Nouvelle ville' }
    });

    const order5 = await Order.create({
      user: customerUser._id,
      orderNumber: '#BS-10005',
      items: [
        { product: productDocs[6]._id, name: productDocs[6].name, image: productDocs[6].images[0] || '', price: 4400, quantity: 1 },
        { product: productDocs[13]._id, name: productDocs[13].name, image: productDocs[13].images[0] || '', price: 3150, quantity: 1 }
      ],
      subtotal: 7550, deliveryFee: 400, total: 7950,
      status: 'delivered', paymentMethod: 'cod', paymentStatus: 'paid',
      shippingAddress: { name: 'Ahmed Benali', phone: '0555123456', wilaya: 'Sétif', commune: 'El Eulma', address: 'Cité des frères' },
      isPaid: true, deliveredAt: new Date(Date.now() - 86400000 * 5)
    });
    console.log('Orders seeded');

    const reviews = await Review.insertMany([
      { user: customerUser._id, product: productDocs[0]._id, rating: 5, comment: 'Beautiful dress! The fabric is amazing and fits perfectly.', verifiedPurchase: true },
      { user: customerUser._id, product: productDocs[1]._id, rating: 4, comment: 'Great quality blouse, true to size.', verifiedPurchase: true },
      { user: customerUser._id, product: productDocs[4]._id, rating: 5, comment: 'Super comfortable sneakers! Love the color.', verifiedPurchase: true },
      { user: customerUser._id, product: productDocs[6]._id, rating: 4, comment: 'Stylish jacket, great for layering.', verifiedPurchase: true },
      { user: customerUser._id, product: productDocs[16]._id, rating: 5, comment: 'Absolutely stunning caftan! The embroidery is gorgeous.', verifiedPurchase: false }
    ]);
    console.log('Reviews seeded');

    for (const review of reviews) {
      const product = await Product.findById(review.product);
      const allReviews = await Review.find({ product: review.product, isActive: true });
      const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
      product.ratingsAverage = Math.round(avg * 10) / 10;
      product.ratingsCount = allReviews.length;
      await product.save();
    }

    const faqs = await FAQ.insertMany([
      { category: 'delivery', question: 'What are the delivery times?', questionAr: 'ما هي أوقات التوصيل؟', questionFr: 'Quels sont les délais de livraison ?', answer: 'Delivery times vary by wilaya zone: Zone A (Algiers): 1-2 days, Zone B: 2-3 days, Zone C: 3-5 days, Zone D: 5-7 days.', answerAr: 'تختلف أوقات التوصيل حسب منطقة الولاية: المنطقة أ (الجزائر): 1-2 يوم، المنطقة ب: 2-3 أيام، المنطقة ج: 3-5 أيام، المنطقة د: 5-7 أيام.', answerFr: 'Les délais de livraison varient selon la zone de wilaya : Zone A (Alger) : 1-2 jours, Zone B : 2-3 jours, Zone C : 3-5 jours, Zone D : 5-7 jours.', order: 1 },
      { category: 'delivery', question: 'How much is delivery?', questionAr: 'كم تكلفة التوصيل؟', questionFr: 'Combien coûte la livraison ?', answer: 'Delivery fees vary by wilaya zone. Free shipping for orders over 3000 DZD.', answerAr: 'تختلف رسوم التوصيل حسب منطقة الولاية. توصيل مجاني للطلبات التي تزيد عن 3000 دينار جزائري.', answerFr: 'Les frais de livraison varient selon la zone de wilaya. Livraison gratuite pour les commandes de plus de 3000 DZD.', order: 2 },
      { category: 'delivery', question: 'Do you deliver to all Algerian wilayas?', questionAr: 'هل توصلون إلى جميع ولايات الجزائر؟', questionFr: 'Livrez-vous dans toutes les wilayas algériennes ?', answer: 'Yes, we deliver to all 58 wilayas of Algeria.', answerAr: 'نعم، نوصل إلى جميع الولايات الـ 58 الجزائرية.', answerFr: 'Oui, nous livrons dans toutes les 58 wilayas d\'Algérie.', order: 3 },
      { category: 'warranty', question: 'What is your return policy?', questionAr: 'ما هي سياسة الإرجاع؟', questionFr: 'Quelle est votre politique de retour ?', answer: 'We accept returns within 7 days of delivery. Products must be unused and in original packaging. Contact us to initiate a return.', answerAr: 'نقبل الإرجاع خلال 7 أيام من التوصيل. يجب أن تكون المنتجات غير مستخدمة وفي عبوتها الأصلية.', answerFr: 'Nous acceptons les retours sous 7 jours après la livraison. Les produits doivent être inutilisés et dans leur emballage d\'origine.', order: 4 },
      { category: 'warranty', question: 'Do your products have a warranty?', questionAr: 'هل منتجاتكم لديها ضمان؟', questionFr: 'Vos produits ont-ils une garantie ?', answer: 'All our products come with a minimum 6-month warranty against manufacturing defects. Some products have a 1-year warranty.', answerAr: 'جميع منتجاتنا تأتي مع ضمان لا يقل عن 6 أشهر ضد عيوب التصنيع. بعض المنتجات لديها ضمان لمدة عام.', answerFr: 'Tous nos produits sont garantis au moins 6 mois contre les défauts de fabrication. Certains produits ont une garantie d\'un an.', order: 5 },
      { category: 'terms', question: 'What payment methods do you accept?', questionAr: 'ما هي طرق الدفع المقبولة؟', questionFr: 'Quels moyens de paiement acceptez-vous ?', answer: 'We accept: Cash on Delivery (COD), Credit/Debit cards (Visa/Mastercard via Stripe), Bank transfer, and Hybrid payment (deposit online + remaining on delivery).', answerAr: 'نقبل: الدفع عند الاستلام، بطاقات الائتمان/الخصم (فيزا/ماستركارد عبر سترايب)، التحويل البنكي، والدفع المختلط (دفع جزء عبر الإنترنت والباقي عند الاستلام).', answerFr: 'Nous acceptons : Paiement à la livraison, Cartes de crédit/débit (Visa/Mastercard via Stripe), Virement bancaire, et Paiement hybride (acompte en ligne + solde à la livraison).', order: 6 },
      { category: 'general', question: 'How can I contact you?', questionAr: 'كيف يمكنني الاتصال بكم؟', questionFr: 'Comment puis-je vous contacter ?', answer: 'You can reach us at: Phone/WhatsApp: 0773363151, Email: bagstyledz@gmail.com, or via our contact form.', answerAr: 'يمكنكم الاتصال بنا على: الهاتف/واتساب: 0773363151، البريد الإلكتروني: bagstyledz@gmail.com، أو عبر نموذج الاتصال.', answerFr: 'Vous pouvez nous joindre au : Téléphone/WhatsApp : 0773363151, Email : bagstyledz@gmail.com, ou via notre formulaire de contact.', order: 7 },
      { category: 'general', question: 'Do you have a loyalty program?', questionAr: 'هل لديكم برنامج ولاء؟', questionFr: 'Avez-vous un programme de fidélité ?', answer: 'Yes! You earn points with every purchase which can be redeemed for discounts on future orders.', answerAr: 'نعم! تكسب نقاطاً مع كل عملية شراء يمكن استبدالها بخصومات على الطلبات المستقبلية.', answerFr: 'Oui ! Vous gagnez des points à chaque achat qui peuvent être échangés contre des réductions sur vos futures commandes.', order: 8 }
    ]);
    console.log('FAQs seeded');

    console.log('');
    console.log('========================================');
    console.log('  Seed Complete!');
    console.log('========================================');
    console.log('  Admin: admin@example.com / Admin123');
    console.log('  User:  customer@example.com / Customer123');
    console.log('========================================');

    if (require.main === module) process.exit(0);
    return { success: true };
  } catch (error) {
    console.error('Seed error:', error);
    if (require.main === module) process.exit(1);
    throw error;
  }
};

if (require.main === module) seed();

module.exports = seed;
