import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2, FiShoppingCart, FiArrowLeft, FiTruck, FiCreditCard } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { t, getCurrentLang } from '../i18n/i18n';
import API from '../utils/axios';

const CartPage = () => {
  const { items, itemCount, subtotal, total, deliveryFee, updateQuantity, removeItem, selectedWilaya, setSelectedWilaya, fetchDeliveryFee, freeShippingThreshold } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const lang = getCurrentLang();
  const [wilayas, setWilayas] = useState([]);
  const [wilayaLoading, setWilayaLoading] = useState(false);

  useEffect(() => {
    const loadWilayas = async () => {
      setWilayaLoading(true);
      try {
        const { data } = await API.get('/wilayas');
        setWilayas(data?.wilayas || data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setWilayaLoading(false);
      }
    };
    loadWilayas();
  }, []);

  useEffect(() => {
    if (selectedWilaya) {
      fetchDeliveryFee(selectedWilaya);
    }
  }, [selectedWilaya]);

  const handleWilayaChange = (e) => {
    const wilaya = e.target.value;
    setSelectedWilaya(wilaya);
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-md mx-auto">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
            <FiShoppingCart className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('cart.emptyTitle')}</h2>
          <p className="text-gray-500 mb-8">{t('cart.emptyDescription')}</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-8 py-3 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200"
          >
            <FiShoppingCart className="w-5 h-5" />
            {t('cart.continueShopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('cart.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{itemCount} {t('cart.items')}</p>
        </div>
        <Link to="/products" className="flex items-center gap-2 text-sm font-medium text-[#7C3AED] hover:text-violet-700 transition-colors">
          <FiArrowLeft className="w-4 h-4" />
          {t('cart.continueShopping')}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('cart.product')}</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">{t('cart.unitPrice')}</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('cart.quantity')}</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">{t('cart.total')}</th>
                  <th className="w-12 px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((item, idx) => {
                  const itemPrice = item.flashSaleActive && item.flashSaleDiscount
                    ? item.price * (1 - item.flashSaleDiscount / 100)
                    : item.discountPercent
                      ? item.price * (1 - item.discountPercent / 100)
                      : item.price;
                  const itemTotal = itemPrice * item.quantity;
                  const imageUrl = item.image
                    ? item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`
                    : '';
                  return (
                    <tr key={`${item.product}-${item.variantName || ''}`} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 border flex-shrink-0">
                            {imageUrl ? (
                              <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs font-bold">{item.name?.charAt(0)}</div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link to={`/product/${item.product}`} className="text-sm font-medium text-gray-900 hover:text-[#7C3AED] transition-colors line-clamp-2">
                              {item.name}
                            </Link>
                            {item.variantName && (
                              <p className="text-xs text-gray-500 mt-0.5">{item.variantName}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <span className="text-sm font-medium text-gray-900">{formatPrice(itemPrice)} {t('common.dzd')}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-1 border rounded-lg w-fit mx-auto">
                          <button
                            onClick={() => updateQuantity(item.product, item.quantity - 1, item.variantName)}
                            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <FiMinus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-gray-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product, item.quantity + 1, item.variantName)}
                            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <FiPlus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <span className="text-sm font-semibold text-[#7C3AED]">{formatPrice(itemTotal)} {t('common.dzd')}</span>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => removeItem(item.product, item.variantName)}
                          className="p-1.5 text-gray-400 hover:text-violet-500 hover:bg-violet-50 rounded-lg transition-colors"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{t('cart.orderSummary')}</h3>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('cart.subtotal')}</span>
                <span className="font-medium text-gray-900">{formatPrice(subtotal)} {t('common.dzd')}</span>
              </div>

              {remainingForFree > 0 && subtotal > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2 text-xs text-orange-700">
                    <FiTruck className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{t('cart.freeShippingHint', { amount: formatPrice(remainingForFree) })}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('cart.deliveryTo')}</label>
                <select
                  value={selectedWilaya}
                  onChange={handleWilayaChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                >
                  <option value="">{t('cart.selectWilaya')}</option>
                  {wilayas.map((w) => (
                    <option key={w._id} value={w.name}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('cart.delivery')}</span>
                <span className={`font-medium ${deliveryFee === 0 ? 'text-green-600' : 'text-gray-900'}`}>
                  {deliveryFee === 0 ? t('product.freeShipping') : `${formatPrice(deliveryFee)} ${t('common.dzd')}`}
                </span>
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between text-base font-bold">
                  <span className="text-gray-900">{t('cart.total')}</span>
                  <span className="text-[#7C3AED]">{formatPrice(total)} {t('common.dzd')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (!user) {
                  navigate('/login', { state: { from: '/checkout' } });
                  return;
                }
                navigate('/checkout');
              }}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200"
            >
              <FiCreditCard className="w-5 h-5" />
              {t('cart.checkout')}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
              <FiTruck className="w-3.5 h-3.5" />
              <span>{t('cart.fastDelivery')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
