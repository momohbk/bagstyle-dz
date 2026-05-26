import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiMinus, FiPlus, FiTruck, FiShield, FiClock, FiChevronLeft, FiChevronRight, FiStar } from 'react-icons/fi';
import API from '../utils/axios';
import { t, getCurrentLang } from '../i18n/i18n';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { StarRating, ReviewCard, FlashSaleTimer, LoadingSpinner, ProductCard } from '../components';
import { toast } from 'react-toastify';

const ProductDetailPage = () => {
  const { id } = useParams();
  const lang = getCurrentLang();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/products/${id}`);
        const prod = data?.product || data;
        setProduct(prod);
        setReviews(prod.reviews || []);
        setSelectedImage(0);
        setSelectedVariant(null);
        setQuantity(1);

        if (prod.category) {
          const relatedRes = await API.get(`/products?category=${prod.category._id || prod.category}&limit=8`);
          const relatedProducts = relatedRes.data?.products || relatedRes.data || [];
          setRelated(relatedProducts.filter(p => p._id !== prod._id));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const price = product?.price || 0;
  const discount = product?.discountPercent || 0;
  const flashActive = product?.flashSaleActive && product?.flashSaleDiscount;
  const flashDiscount = flashActive ? (product?.flashSaleDiscount || 0) : 0;
  const effectiveDiscount = flashActive ? flashDiscount : discount;
  const variantPrice = selectedVariant?.price || price;
  const discountedPrice = effectiveDiscount > 0 ? variantPrice * (1 - effectiveDiscount / 100) : variantPrice;
  const stock = selectedVariant?.stock ?? product?.stock ?? 0;
  const images = product?.images?.length ? product.images : [];
  const freeShipping = discountedPrice >= 3000;
  const bulkQty = product?.bulkDiscountQty || 5;
  const bulkPercent = product?.bulkDiscountPercent || 5;
  const hasBulkDiscount = product?.bulkDiscount && quantity >= bulkQty;

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  const handleAddToCart = () => {
    if (stock === 0) return;
    addItem(product, quantity, selectedVariant ? { name: selectedVariant.name, price: selectedVariant.price, stock: selectedVariant.stock } : null);
    toast.success(t('product.addedToCart'));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error(t('product.loginToReview')); return; }
    if (!reviewForm.rating) { toast.error(t('product.selectRating')); return; }
    setSubmittingReview(true);
    try {
      const { data } = await API.post(`/products/${id}/reviews`, reviewForm);
      const newReview = data?.review || data;
      setReviews(prev => [newReview, ...prev]);
      setReviewForm({ rating: 0, comment: '' });
      toast.success(t('product.reviewSubmitted'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('product.reviewError'));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleWishlist = async () => {
    if (!user) { toast.error(t('product.loginToWishlist')); return; }
    try {
      if (wishlisted) {
        await API.delete(`/wishlist/${id}`);
        setWishlisted(false);
        toast.success(t('product.removedFromWishlist'));
      } else {
        await API.post('/wishlist', { productId: id });
        setWishlisted(true);
        toast.success(t('product.addedToWishlist'));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t('product.wishlistError'));
    }
  };

  if (loading) return <LoadingSpinner message={t('product.loading')} />;
  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('product.notFound')}</h2>
      <Link to="/products" className="text-[#7C3AED] hover:underline">{t('common.backToProducts')}</Link>
    </div>
  );

  const getImageUrl = (img) => img?.startsWith('http') ? img : `http://localhost:5000${img}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Link to="/" className="hover:text-[#7C3AED] transition-colors">{t('common.home')}</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#7C3AED] transition-colors">{t('common.products')}</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 border mb-4 relative group">
            {images[selectedImage] ? (
              <img src={getImageUrl(images[selectedImage])} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl font-bold">{product.name?.charAt(0)}</div>
            )}
            {effectiveDiscount > 0 && (
              <span className="absolute top-4 left-4 bg-[#7C3AED] text-white text-sm font-bold px-3 py-1.5 rounded-lg">-{effectiveDiscount}%</span>
            )}
            {flashActive && (
              <span className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-sm font-bold px-3 py-1.5 rounded-lg animate-pulse">{t('product.flashSale')}</span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                    idx === selectedImage ? 'border-[#7C3AED] shadow-md' : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>

          <div className="flex items-center gap-2 mb-4">
            <StarRating rating={product.ratingsAverage || 0} readonly />
            <span className="text-sm text-gray-500">
              ({product.ratingsCount || 0} {t('product.reviews')})
            </span>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl font-bold text-[#7C3AED]">{formatPrice(discountedPrice)} {t('common.dzd')}</span>
            {effectiveDiscount > 0 && (
              <span className="text-lg text-gray-400 line-through">{formatPrice(variantPrice)} {t('common.dzd')}</span>
            )}
            {effectiveDiscount > 0 && (
              <span className="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded-lg">{t('product.youSave')} {formatPrice(variantPrice - discountedPrice)} {t('common.dzd')}</span>
            )}
          </div>

          {flashActive && product.flashSaleEnd && (
            <div className="mb-4">
              <FlashSaleTimer endDate={product.flashSaleEnd} />
            </div>
          )}

          {product.variants?.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">{t('product.variants')}</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setSelectedVariant(v); setQuantity(1); }}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                      selectedVariant?.name === v.name
                        ? 'border-[#7C3AED] bg-[#7C3AED]/5 text-[#7C3AED] ring-1 ring-[#7C3AED]'
                        : 'border-gray-300 text-gray-700 hover:border-gray-500'
                    }`}
                  >
                    {v.name} - {formatPrice(v.price)} {t('common.dzd')}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1 border rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <FiMinus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-base font-medium text-gray-900">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                className="p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <FiPlus className="w-4 h-4" />
              </button>
            </div>

            <span className={`text-sm font-medium ${stock === 0 ? 'text-violet-500' : stock < 5 ? 'text-yellow-500' : 'text-green-500'}`}>
              {stock === 0 ? t('product.outOfStock') : stock < 5 ? t('product.lowStock', { count: stock }) : t('product.inStock')}
            </span>
          </div>

          {hasBulkDiscount && (
            <p className="text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg mb-4">
              {t('product.bulkDiscount', { qty: bulkQty, percent: bulkPercent })}
            </p>
          )}

          {freeShipping && (
            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg mb-4">
              <FiTruck className="w-4 h-4" />
              <span className="font-medium">{t('product.freeShipping')}</span>
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={handleAddToCart}
              disabled={stock === 0}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-base font-semibold transition-all ${
                stock === 0
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-[#7C3AED] text-white hover:bg-violet-700 shadow-lg shadow-violet-200'
              }`}
            >
              <FiShoppingCart className="w-5 h-5" />
              {t('product.addToCart')}
            </button>
            <button
              onClick={handleWishlist}
              className={`p-3 rounded-xl border transition-all ${
                wishlisted ? 'border-[#7C3AED] text-[#7C3AED] bg-[#7C3AED]/5' : 'border-gray-300 text-gray-500 hover:border-gray-500'
              }`}
            >
              <FiHeart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2.5 rounded-lg">
              <FiTruck className="w-4 h-4 text-[#7C3AED]" />
              <span>{t('product.fastDelivery')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2.5 rounded-lg">
              <FiShield className="w-4 h-4 text-[#7C3AED]" />
              <span>{t('product.securePayment')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2.5 rounded-lg">
              <FiClock className="w-4 h-4 text-[#7C3AED]" />
              <span>{t('product.returns')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2.5 rounded-lg">
              <FiShield className="w-4 h-4 text-[#7C3AED]" />
              <span>{t('product.authentic')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t('product.description')}</h2>
          <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
            {product.description || t('product.noDescription')}
          </div>

          {product.specifications?.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">{t('product.specifications')}</h3>
              <table className="w-full border-collapse">
                <tbody>
                  {product.specifications.map((spec, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 w-1/3 border">{spec.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 border">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          {product.bulkDiscount && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200 mb-6">
              <h3 className="text-base font-bold text-green-800 mb-2">{t('product.bulkPricing')}</h3>
              <p className="text-sm text-green-700">
                {t('product.bulkInfo', { qty: bulkQty, percent: bulkPercent })}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">{t('product.reviews')} ({reviews.length})</h2>
        </div>

        {user && (
          <form onSubmit={handleSubmitReview} className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
            <h3 className="text-base font-semibold text-gray-900 mb-4">{t('product.writeReview')}</h3>
            <div className="mb-4">
              <StarRating rating={reviewForm.rating} onRate={(val) => setReviewForm(prev => ({ ...prev, rating: val }))} readonly={false} />
            </div>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
              placeholder={t('product.reviewPlaceholder')}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none resize-none mb-4"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="px-6 py-2.5 bg-[#7C3AED] text-white text-sm font-semibold rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors"
            >
              {submittingReview ? t('common.submitting') : t('product.submitReview')}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="text-gray-500 text-sm py-8 text-center">{t('product.noReviews')}</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review, idx) => (
              <ReviewCard key={review._id || idx} review={review} />
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">{t('product.relatedProducts')}</h2>
            <Link to={product.category ? `/products?category=${product.category._id || product.category}` : '/products'} className="text-sm font-semibold text-[#7C3AED] hover:text-violet-700 transition-colors">
              {t('common.viewAll')}
            </Link>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-4 snap-x">
            {related.map(product => (
              <div key={product._id} className="min-w-[260px] snap-start">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
