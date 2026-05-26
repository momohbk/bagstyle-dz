import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCreditCard, FiDollarSign, FiRefreshCw, FiShield, FiTruck, FiCheck } from 'react-icons/fi';
import API from '../utils/axios';
import { t, getCurrentLang } from '../i18n/i18n';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { LoadingSpinner } from '../components';
import { toast } from 'react-toastify';

const PAYMENT_METHODS = [
  { value: 'cod', label: 'payment.cod', icon: FiDollarSign, desc: 'payment.codDesc' },
  { value: 'card', label: 'payment.card', icon: FiCreditCard, desc: 'payment.cardDesc' },
  { value: 'bank_transfer', label: 'payment.bankTransfer', icon: FiRefreshCw, desc: 'payment.bankDesc' },
  { value: 'hybrid', label: 'payment.hybrid', icon: FiShield, desc: 'payment.hybridDesc' },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const lang = getCurrentLang();
  const { user } = useAuth();
  const { items, subtotal, total, deliveryFee, selectedWilaya, setSelectedWilaya, fetchDeliveryFee, clearCart, freeShippingThreshold } = useCart();

  const [wilayas, setWilayas] = useState([]);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    wilaya: selectedWilaya || '',
    commune: '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login', { state: { from: '/checkout' } }); return; }
    if (items.length === 0) { navigate('/cart'); return; }
  }, [user, items, navigate]);

  useEffect(() => {
    const loadWilayas = async () => {
      try {
        const { data } = await API.get('/wilayas');
        setWilayas(data?.wilayas || data || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadWilayas();
  }, []);

  useEffect(() => {
    if (form.wilaya) {
      fetchDeliveryFee(form.wilaya);
    }
  }, [form.wilaya]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.wilaya || !form.commune || !form.address) {
      toast.error(t('checkout.fillAllFields'));
      return;
    }
    setSubmitting(true);
    try {
      const orderData = {
        items: items.map(i => ({
          product: i.product,
          variantName: i.variantName,
          quantity: i.quantity,
          price: i.price,
        })),
        shippingAddress: { name: form.name, phone: form.phone, wilaya: form.wilaya, commune: form.commune, address: form.address },
        paymentMethod,
        deliveryFee,
      };

      if (paymentMethod === 'card' || paymentMethod === 'hybrid') {
        const { data } = await API.post('/orders/create-stripe-session', orderData);
        if (data.url) {
          window.location.href = data.url;
        } else {
          toast.error(t('checkout.stripeError'));
        }
      } else {
        const { data } = await API.post('/orders', orderData);
        clearCart();
        setSelectedWilaya('');
        navigate(`/order-success/${data._id || data.order?._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t('checkout.orderError'));
    } finally {
      setSubmitting(false);
    }
  };

  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">{t('checkout.title')}</h1>

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{t('checkout.shippingInfo')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('checkout.fullName')}</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={t('checkout.namePlaceholder')}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('checkout.phone')}</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder={t('checkout.phonePlaceholder')}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('checkout.wilaya')}</label>
                  <select
                    name="wilaya"
                    value={form.wilaya}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                  >
                    <option value="">{t('checkout.selectWilaya')}</option>
                    {wilayas.map((w) => (
                      <option key={w._id} value={w.name}>{w.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('checkout.commune')}</label>
                  <input
                    type="text"
                    name="commune"
                    value={form.commune}
                    onChange={handleChange}
                    placeholder={t('checkout.communePlaceholder')}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('checkout.address')}</label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder={t('checkout.addressPlaceholder')}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{t('checkout.paymentMethod')}</h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map((pm) => {
                  const Icon = pm.icon;
                  return (
                    <label
                      key={pm.value}
                      className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === pm.value
                          ? 'border-[#7C3AED] bg-[#7C3AED]/5 ring-1 ring-[#7C3AED]'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={pm.value}
                        checked={paymentMethod === pm.value}
                        onChange={() => setPaymentMethod(pm.value)}
                        className="mt-1 accent-[#7C3AED]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="w-5 h-5 text-[#7C3AED]" />
                          <span className="text-sm font-semibold text-gray-900">{t(pm.label)}</span>
                          {paymentMethod === pm.value && (
                            <FiCheck className="w-4 h-4 text-[#7C3AED] ml-auto" />
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{t(pm.desc)}</p>
                        {pm.value === 'card' && (
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-medium">Visa</span>
                            <span className="text-xs bg-violet-100 text-red-700 px-2 py-0.5 rounded font-medium">Mastercard</span>
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded font-medium">CCI</span>
                          </div>
                        )}
                        {pm.value === 'hybrid' && (
                          <div className="mt-2 text-xs text-gray-500">
                            {t('checkout.hybridDetail')}
                          </div>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4">{t('checkout.orderSummary')}</h3>

              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {items.map((item, idx) => {
                  const itemPrice = item.flashSaleActive && item.flashSaleDiscount
                    ? item.price * (1 - item.flashSaleDiscount / 100)
                    : item.discountPercent
                      ? item.price * (1 - item.discountPercent / 100)
                      : item.price;
                  return (
                    <div key={`${item.product}-${item.variantName || ''}`} className="flex justify-between text-sm">
                      <div className="flex-1 min-w-0 mr-2">
                        <p className="text-gray-900 truncate">{item.name}</p>
                        {item.variantName && <p className="text-xs text-gray-500">{item.variantName}</p>}
                        <p className="text-xs text-gray-500">{t('checkout.qty')}: {item.quantity}</p>
                      </div>
                      <span className="font-medium text-gray-900 flex-shrink-0">{formatPrice(itemPrice * item.quantity)} {t('common.dzd')}</span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t('checkout.subtotal')}</span>
                  <span className="font-medium text-gray-900">{formatPrice(subtotal)} {t('common.dzd')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t('checkout.delivery')}</span>
                  <span className={`font-medium ${deliveryFee === 0 ? 'text-green-600' : 'text-gray-900'}`}>
                    {deliveryFee === 0 ? t('product.freeShipping') : `${formatPrice(deliveryFee)} ${t('common.dzd')}`}
                  </span>
                </div>
                {remainingForFree > 0 && subtotal > 0 && (
                  <div className="bg-orange-50 rounded-lg px-3 py-2 text-xs text-orange-700 flex items-center gap-2">
                    <FiTruck className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{formatPrice(remainingForFree)} {t('common.dzd')} {t('checkout.forFreeShipping')}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold border-t pt-2">
                  <span className="text-gray-900">{t('checkout.total')}</span>
                  <span className="text-[#7C3AED]">{formatPrice(total)} {t('common.dzd')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-violet-200"
              >
                {submitting ? (
                  <>
                    <FiRefreshCw className="w-5 h-5 animate-spin" />
                    {t('checkout.processing')}
                  </>
                ) : (
                  <>
                    <FiShield className="w-5 h-5" />
                    {t('checkout.placeOrder')}
                  </>
                )}
              </button>

              <p className="mt-4 text-xs text-gray-400 text-center flex items-center justify-center gap-1">
                <FiShield className="w-3.5 h-3.5" />
                {t('checkout.secureInfo')}
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
