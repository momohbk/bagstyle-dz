import React, { useState } from 'react';
import { FiSearch, FiPackage, FiCheck, FiTruck, FiClock, FiHome, FiMapPin, FiPhone, FiMail, FiDollarSign, FiCreditCard } from 'react-icons/fi';
import API from '../utils/axios';
import { t, getCurrentLang } from '../i18n/i18n';
import { LoadingSpinner } from '../components';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered'];
const STATUS_LABELS = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
};
const STATUS_ICONS = {
  pending: FiClock,
  processing: FiPackage,
  shipped: FiTruck,
  delivered: FiCheck,
};

const TrackOrderPage = () => {
  const lang = getCurrentLang();
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      setError(t('trackOrder.enterNumber'));
      return;
    }
    setLoading(true);
    setError('');
    setOrder(null);
    setSearched(true);
    try {
      const { data } = await API.get(`/orders/tracking/${orderNumber.trim()}`);
      setOrder(data?.order || data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError(t('trackOrder.notFound'));
      } else {
        setError(err.response?.data?.message || t('trackOrder.error'));
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusIndex = (status) => STATUSES.indexOf(status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#7C3AED]/10 flex items-center justify-center">
          <FiPackage className="w-7 h-7 text-[#7C3AED]" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">{t('trackOrder.title')}</h1>
        <p className="text-sm text-gray-500 mt-2">{t('trackOrder.subtitle')}</p>
      </div>

      <form onSubmit={handleTrack} className="max-w-lg mx-auto mb-10">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={orderNumber}
              onChange={(e) => { setOrderNumber(e.target.value); setError(''); }}
              placeholder={t('trackOrder.placeholder')}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-violet-700 disabled:opacity-50 transition-colors shadow-lg shadow-violet-200"
          >
            {loading ? t('common.loading') : t('trackOrder.track')}
          </button>
        </div>
        {error && (
          <p className="text-sm text-violet-500 mt-2">{error}</p>
        )}
      </form>

      {loading && <LoadingSpinner message={t('trackOrder.searching')} />}

      {order && !loading && (
        <div className="space-y-8">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{order.orderNumber || order._id}</h2>
                <p className="text-sm text-gray-500 mt-1">{t('trackOrder.placedOn')} {formatDate(order.createdAt)}</p>
              </div>
              <span className={`text-sm font-semibold px-4 py-2 rounded-full ${
                order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                order.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {STATUS_LABELS[order.status] || order.status}
              </span>
            </div>

            <div className="relative mb-8">
              <div className="hidden sm:block absolute left-[17px] top-0 bottom-0 w-0.5 bg-gray-200" />
              <div className="space-y-6 relative">
                {STATUSES.map((status, idx) => {
                  const Icon = STATUS_ICONS[status];
                  const isActive = getStatusIndex(order.status) >= idx;
                  const isLast = idx === STATUSES.length - 1;
                  return (
                    <div key={status} className="flex items-start gap-4 relative">
                      <div className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isActive ? 'bg-[#7C3AED] text-white' : 'bg-gray-100 text-gray-400'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="pt-1.5">
                        <p className={`text-sm font-semibold ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                          {t(`trackOrder.${status}`)}
                        </p>
                        {isActive && order[`${status}At`] && (
                          <p className="text-xs text-gray-500 mt-0.5">{formatDate(order[`${status}At`])}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FiMapPin className="w-4 h-4 text-[#7C3AED]" />
                  {t('trackOrder.shippingAddress')}
                </h3>
                <div className="space-y-1 text-sm text-gray-700">
                  <p>{order.shippingAddress?.name || order.shipping?.name}</p>
                  <p>{order.shippingAddress?.phone || order.shipping?.phone}</p>
                  <p>{order.shippingAddress?.address || order.shipping?.address}, {order.shippingAddress?.commune || order.shipping?.commune}</p>
                  <p>{order.shippingAddress?.wilaya || order.shipping?.wilaya}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FiCreditCard className="w-4 h-4 text-[#7C3AED]" />
                  {t('trackOrder.payment')}
                </h3>
                <div className="space-y-1 text-sm text-gray-700">
                  <p className="flex items-center gap-2">
                    <FiDollarSign className="w-3.5 h-3.5 text-gray-400" />
                    {t('trackOrder.total')}: {formatPrice(order.total)} {t('common.dzd')}
                  </p>
                  <p className="flex items-center gap-2">
                    <FiCreditCard className="w-3.5 h-3.5 text-gray-400" />
                    {order.paymentMethod}
                  </p>
                  <p className="flex items-center gap-2">
                    <FiCheck className="w-3.5 h-3.5 text-gray-400" />
                    {order.paymentStatus === 'paid' ? t('trackOrder.paid') : t('trackOrder.unpaid')}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiPackage className="w-4 h-4 text-[#7C3AED]" />
                {t('trackOrder.items')} ({order.items?.length || 0})
              </h3>
              <div className="divide-y divide-gray-100 border rounded-xl overflow-hidden">
                {order.items?.map((item, idx) => {
                  const imageUrl = item.image
                    ? item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`
                    : '';
                  return (
                    <div key={idx} className="flex items-center gap-4 p-4">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-50 border flex-shrink-0">
                        {imageUrl ? (
                          <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs font-bold">{item.name?.charAt(0)}</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                        {item.variantName && <p className="text-xs text-gray-500">{item.variantName}</p>}
                        <p className="text-xs text-gray-500">{t('checkout.qty')}: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-semibold text-gray-900 flex-shrink-0">
                        {formatPrice(item.price * item.quantity)} {t('common.dzd')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {!order && !loading && searched && !error && (
        <div className="text-center py-12">
          <FiPackage className="w-20 h-20 mx-auto text-gray-200 mb-4" />
          <p className="text-gray-500">{t('trackOrder.notFound')}</p>
        </div>
      )}
    </div>
  );
};

export default TrackOrderPage;
