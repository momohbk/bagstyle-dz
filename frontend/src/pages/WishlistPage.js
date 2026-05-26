import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiX } from 'react-icons/fi';
import API from '../utils/axios';
import { t, getCurrentLang } from '../i18n/i18n';

const WISHLIST_KEY = 'iraha_wishlist';

const getWishlistIds = () => {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
  } catch {
    return [];
  }
};

const setWishlistIds = (ids) => {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
};

const WishlistPage = () => {
  const lang = getCurrentLang();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    setLoading(true);
    const ids = getWishlistIds();
    if (ids.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    try {
      const results = await Promise.allSettled(ids.map((id) => API.get(`/products/${id}`)));
      const fetched = results
        .filter((r) => r.status === 'fulfilled')
        .map((r) => r.value.data?.product || r.value.data);
      setProducts(fetched.filter(Boolean));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const removeFromWishlist = (productId) => {
    const ids = getWishlistIds().filter((id) => id !== productId);
    setWishlistIds(ids);
    setProducts((prev) => prev.filter((p) => p._id !== productId));
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  const getImageUrl = (product) => {
    const img = product.images?.[0] || product.image;
    if (!img) return '';
    return img.startsWith('http') ? img : `http://localhost:5000${img}`;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-md mx-auto">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
            <FiHeart className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">My Wishlist</h2>
          <p className="text-gray-500 mb-8">Your wishlist is empty</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-8 py-3 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200"
          >
            <FiHeart className="w-5 h-5" />
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
          <p className="text-sm text-gray-500 mt-1">{products.length} {products.length === 1 ? 'item' : 'items'}</p>
        </div>
        <Link to="/products" className="text-sm font-medium text-[#7C3AED] hover:text-violet-700 transition-colors">
          {t('cart.continueShopping')}
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => {
          const price = product.price || 0;
          const discount = product.discountPercent || 0;
          const flashActive = product.flashSaleActive && product.flashSaleDiscount;
          const effectiveDiscount = flashActive ? (product.flashSaleDiscount || 0) : discount;
          const discountedPrice = effectiveDiscount > 0 ? price * (1 - effectiveDiscount / 100) : price;

          return (
            <div key={product._id} className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col">
              <Link to={`/product/${product._id}`} className="relative block overflow-hidden aspect-square">
                {getImageUrl(product) ? (
                  <img src={getImageUrl(product)} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">{product.name?.charAt(0)}</span>
                  </div>
                )}
                {effectiveDiscount > 0 && (
                  <span className="absolute top-2 left-2 bg-[#7C3AED] text-white text-xs font-bold px-2 py-1 rounded-md">
                    -{effectiveDiscount}%
                  </span>
                )}
                <button
                  onClick={(e) => { e.preventDefault(); removeFromWishlist(product._id); }}
                  className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-violet-50 transition-colors"
                >
                  <FiX className="w-4 h-4 text-violet-500" />
                </button>
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <Link to={`/product/${product._id}`}>
                  <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 hover:text-[#7C3AED] transition-colors mb-2">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg font-bold text-[#7C3AED]">{formatPrice(discountedPrice)} {t('common.dzd')}</span>
                  {effectiveDiscount > 0 && (
                    <span className="text-sm text-gray-400 line-through">{formatPrice(price)} {t('common.dzd')}</span>
                  )}
                </div>
                <div className="mt-auto flex gap-2">
                  <Link
                    to={`/product/${product._id}`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-[#7C3AED] text-white text-sm font-semibold rounded-lg hover:bg-violet-700 transition-colors"
                  >
                    <FiShoppingCart className="w-4 h-4" />
                    {t('product.addToCart')}
                  </Link>
                  <button
                    onClick={() => removeFromWishlist(product._id)}
                    className="px-3 py-2.5 border border-gray-300 text-gray-500 text-sm font-medium rounded-lg hover:bg-violet-50 hover:text-violet-500 hover:border-red-200 transition-colors"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WishlistPage;
