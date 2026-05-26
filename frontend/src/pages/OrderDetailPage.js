import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiPackage, FiCheck, FiTruck, FiClock, FiMapPin, FiCreditCard, FiDollarSign, FiArrowLeft, FiX } from 'react-icons/fi';
import API from '../utils/axios';
import { t, getCurrentLang } from '../i18n/i18n';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered'];
const STATUS_ICONS = {
  pending: FiClock,
  processing: FiPackage,
  shipped: FiTruck,
  delivered: FiCheck,
};
const STATUS_COLORS = {
  pending: 'bg-gray-100 text-gray-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-yellow-100 text-yellow-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-violet-100 text-red-700',
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const lang = getCurrentLang();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/orders/${id}`);
        setOrder(data?.order || data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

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

  const getStatusIndex = (status) => STATUSES.indexOf(status);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <FiPackage className="w-20 h-20 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Order not found</p>
          <Link to="/orders" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#7C3AED] hover:text-violet-700">
            <FiArrowLeft className="w-4 h-4" />
            {t('orders.title')}
          </Link>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-[#7C3AED] hover:text-violet-700 transition-colors mb-6">
        <FiArrowLeft className="w-4 h-4" />
        {t('orders.title')}
      </Link>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{order.orderNumber || `#${order._id?.slice(-6).toUpperCase()}`}</h1>
            <p className="text-sm text-gray-500 mt-1">{t('trackOrder.placedOn') || 'Placed on'} {formatDate(order.createdAt)}</p>
          </div>
          <span className={`text-sm font-semibold px-4 py-2 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
            {t(`orders.${order.status}`) || order.status}
          </span>
        </div>

        {isCancelled ? (
          <div className="flex items-center gap-3 p-4 bg-violet-50 border border-red-200 rounded-xl mb-8">
            <FiX className="w-5 h-5 text-violet-500" />
            <div>
              <p className="text-sm font-semibold text-red-700">Order Cancelled</p>
              {order.cancelledAt && (
                <p className="text-xs text-violet-500 mt-0.5">{formatDate(order.cancelledAt)}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="relative mb-8">
            <div className="hidden sm:block absolute left-[17px] top-0 bottom-0 w-0.5 bg-gray-200" />
            <div className="space-y-6 relative">
              {STATUSES.map((status, idx) => {
                const Icon = STATUS_ICONS[status];
                const isActive = getStatusIndex(order.status) >= idx;
                return (
                  <div key={status} className="flex items-start gap-4 relative">
                    <div className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isActive ? 'bg-[#7C3AED] text-white' : 'bg-gray-100 text-gray-400'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="pt-1.5">
                      <p className={`text-sm font-semibold ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                        {t(`orders.${status}`) || status}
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
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FiMapPin className="w-4 h-4 text-[#7C3AED]" />
              {t('trackOrder.shippingAddress') || 'Shipping Address'}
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
              {t('order.paymentMethod') || 'Payment'}
            </h3>
            <div className="space-y-1 text-sm text-gray-700">
              <p className="flex items-center gap-2">
                <FiDollarSign className="w-3.5 h-3.5 text-gray-400" />
                {t('order.total') || 'Total'}: {formatPrice(order.total)} {t('common.dzd')}
              </p>
              <p className="flex items-center gap-2">
                <FiCreditCard className="w-3.5 h-3.5 text-gray-400" />
                {order.paymentMethod}
              </p>
              <p className="flex items-center gap-2">
                <FiCheck className="w-3.5 h-3.5 text-gray-400" />
                {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
              </p>
            </div>
            {order.trackingNumber && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500 mb-1">{t('order.tracking') || 'Tracking Number'}</p>
                <p className="text-sm font-medium text-gray-900">{order.trackingNumber}</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiPackage className="w-4 h-4 text-[#7C3AED]" />
            {t('order.items') || 'Items'} ({order.items?.length || 0})
          </h3>
          <div className="divide-y divide-gray-100 border rounded-xl overflow-hidden mb-6">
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
                    <p className="text-xs text-gray-500">{t('checkout.qty') || 'Qty'}: {item.quantity}</p>
                    <p className="text-xs text-gray-500">{formatPrice(item.price)} {t('common.dzd')} each</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 flex-shrink-0">
                    {formatPrice(item.price * item.quantity)} {t('common.dzd')}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="bg-gray-50 rounded-xl p-4 max-w-xs ml-auto">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">{t('checkout.subtotal') || 'Subtotal'}</span>
                <span className="font-medium text-gray-900">{formatPrice(order.subtotal || order.total)} {t('common.dzd')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t('checkout.delivery') || 'Delivery'}</span>
                <span className="font-medium text-gray-900">
                  {order.deliveryFee === 0 ? (t('product.freeShipping') || 'Free') : `${formatPrice(order.deliveryFee)} ${t('common.dzd')}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold border-t pt-2">
                <span className="text-gray-900">{t('checkout.total') || 'Total'}</span>
                <span className="text-[#7C3AED]">{formatPrice(order.total)} {t('common.dzd')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
