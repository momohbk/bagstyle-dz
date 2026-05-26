import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiStar } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { t, getCurrentLang } from '../i18n/i18n';

const ProductCard = ({ product }) => {
  const { addItem } = useCart();
  const lang = getCurrentLang();

  const price = product.price || 0;
  const discount = product.discountPercent || 0;
  const flashActive = product.flashSaleActive && product.flashSaleDiscount;
  const flashDiscount = flashActive ? (product.flashSaleDiscount || 0) : 0;
  const effectiveDiscount = flashActive ? flashDiscount : discount;
  const discountedPrice = effectiveDiscount > 0 ? price * (1 - effectiveDiscount / 100) : price;

  const renderStars = (rating) => {
    const stars = [];
    const full = Math.floor(rating || 0);
    const half = (rating || 0) % 1 >= 0.5;
    for (let i = 0; i < 5; i++) {
      if (i < full) stars.push(<FiStar key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />);
      else if (i === full && half) stars.push(
        <span key={i} className="relative w-3.5 h-3.5">
          <FiStar className="absolute w-3.5 h-3.5 text-gray-300" />
          <FiStar className="absolute w-3.5 h-3.5 fill-yellow-400 text-yellow-400" style={{ clipPath: 'inset(0 50% 0 0)' }} />
        </span>
      );
      else stars.push(<FiStar key={i} className="w-3.5 h-3.5 text-gray-300" />);
    }
    return stars;
  };

  const stock = product.stock ?? 0;
  const stockClass = stock === 0 ? 'text-violet-500' : stock < 5 ? 'text-yellow-500' : 'text-green-500';
  const stockText = stock === 0 ? t('product.outOfStock') : stock < 5 ? t('product.lowStock', { count: stock }) : t('product.inStock');

  const imageUrl = product.images?.[0]
    ? product.images[0].startsWith('http') ? product.images[0] : `http://localhost:5000${product.images[0]}`
    : '';

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  return (
    <div className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col">
      <Link to={`/product/${product._id}`} className="relative block overflow-hidden aspect-square">
        {imageUrl ? (
          <img src={imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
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
        {flashActive && (
          <span className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-md animate-pulse">
            {t('product.flashSale')}
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to={`/product/${product._id}`}>
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 hover:text-[#7C3AED] transition-colors mb-1">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mb-2">
          {renderStars(product.ratingsAverage)}
          <span className="text-xs text-gray-500 ml-1">({product.ratingsCount || 0})</span>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg font-bold text-[#7C3AED]">{formatPrice(discountedPrice)} {t('common.dzd')}</span>
          {effectiveDiscount > 0 && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(price)} {t('common.dzd')}</span>
          )}
        </div>

        <p className={`text-xs font-medium mb-3 ${stockClass}`}>{stockText}</p>

        <div className="mt-auto">
          <button
            onClick={() => addItem(product, 1, null)}
            disabled={stock === 0}
            className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              stock === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-[#7C3AED] text-white hover:bg-violet-700'
            }`}
          >
            <FiShoppingCart className="w-4 h-4" />
            {t('product.addToCart')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
