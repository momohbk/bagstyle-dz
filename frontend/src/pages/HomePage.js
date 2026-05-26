import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiTag } from 'react-icons/fi';
import API from '../utils/axios';
import { t } from '../i18n/i18n';
import { ProductCard, FlashSaleTimer, HeroBanner, LoadingSpinner } from '../components';

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [flashSales, setFlashSales] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, flashRes, catRes] = await Promise.all([
          API.get('/products?featured=true&limit=8'),
          API.get('/products?flashSale=true&limit=4'),
          API.get('/categories'),
        ]);
        setFeatured(featuredRes.data?.products || featuredRes.data || []);
        setFlashSales(flashRes.data?.products || flashRes.data || []);
        setCategories(catRes.data?.categories || catRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner message={t('home.loading')} />;

  return (
    <div>
      <HeroBanner />

      {flashSales.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-[#7C3AED] text-white p-2 rounded-lg">
                <FiTag className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{t('home.flashSales')}</h2>
              {flashSales[0]?.flashSaleEnd && <FlashSaleTimer endDate={flashSales[0].flashSaleEnd} />}
            </div>
            <Link to="/products?flashSale=true" className="flex items-center gap-1 text-sm font-semibold text-[#7C3AED] hover:text-violet-700 transition-colors">
              {t('common.viewAll')}
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {flashSales.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">{t('home.featuredProducts')}</h2>
          <Link to="/products?sort=featured" className="flex items-center gap-1 text-sm font-semibold text-[#7C3AED] hover:text-violet-700 transition-colors">
            {t('common.viewAll')}
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">{t('home.categories')}</h2>
            <Link to="/products" className="flex items-center gap-1 text-sm font-semibold text-[#7C3AED] hover:text-violet-700 transition-colors">
              {t('common.viewAll')}
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map(cat => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="group bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-lg hover:border-[#7C3AED] transition-all duration-300"
              >
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-violet-50 flex items-center justify-center group-hover:bg-[#7C3AED] transition-colors">
                  {cat.image ? (
                    <img src={cat.image.startsWith('http') ? cat.image : `http://localhost:5000${cat.image}`} alt={cat.name} className="w-10 h-10 object-contain" />
                  ) : (
                    <FiTag className="w-6 h-6 text-[#7C3AED] group-hover:text-white transition-colors" />
                  )}
                </div>
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-[#7C3AED] transition-colors">{cat.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{cat.productCount || 0} {t('common.products')}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
