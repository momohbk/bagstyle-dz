import React, { useState, useEffect } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import API from '../../utils/axios';

const STATUS_FLOW = ['pending', 'processing', 'shipped', 'delivered'];

const STATUS_COLORS = {
  pending: 'bg-gray-100 text-gray-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-yellow-100 text-yellow-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-violet-100 text-red-700',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders/admin');
        setOrders(data?.orders || data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const updateStatus = async (id, newStatus) => {
    setSaving(id);
    try {
      await API.put(`/orders/${id}/status`, { status: newStatus });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, status: newStatus } : o));
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(null);
    }
  };

  const updateTracking = async (id, trackingNumber) => {
    try {
      await API.put(`/orders/${id}/tracking`, { trackingNumber });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, trackingNumber } : o));
    } catch (err) {
      console.error(err);
    }
  };

  const formatPrice = (val) => new Intl.NumberFormat('en-US').format(val);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const filtered = statusFilter ? orders.filter(o => o.status === statusFilter) : orders;

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-16">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <div className="flex items-center gap-2">
          {['', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                statusFilter === status
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Order #</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Customer</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Total</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Payment</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-700"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <React.Fragment key={order._id}>
                  <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                    <td className="px-4 py-3 font-medium text-gray-900">{order.orderNumber || `#${order._id?.slice(-6)}`}</td>
                    <td className="px-4 py-3 text-gray-600">{order.shippingAddress?.fullName || order.user?.name || 'Guest'}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(order.total)} DZD</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>{order.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{order.paymentMethod}</td>
                    <td className="px-4 py-3 text-right">
                      {expanded === order._id ? <FiChevronUp className="w-4 h-4 text-gray-400 ml-auto" /> : <FiChevronDown className="w-4 h-4 text-gray-400 ml-auto" />}
                    </td>
                  </tr>
                  {expanded === order._id && (
                    <tr key={`${order._id}-details`}>
                      <td colSpan={7} className="px-6 py-4 bg-gray-50">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-3">Order Items</h4>
                            <div className="space-y-2">
                              {order.items?.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3 text-sm">
                                  <img src={item.image || item.images?.[0] || '/placeholder.png'} alt="" className="w-10 h-10 object-cover rounded" />
                                  <div className="flex-1">
                                    <p className="font-medium text-gray-900">{item.name || item.product?.name}</p>
                                    <p className="text-gray-500">Qty: {item.quantity} x {formatPrice(item.price)} DZD</p>
                                  </div>
                                  <p className="font-medium">{formatPrice(item.price * item.quantity)} DZD</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <h4 className="text-sm font-semibold text-gray-900 mb-3">Update Status</h4>
                              <div className="flex items-center gap-2 flex-wrap">
                                {STATUS_FLOW.map(status => {
                                  const currentIdx = STATUS_FLOW.indexOf(order.status);
                                  const statusIdx = STATUS_FLOW.indexOf(status);
                                  const canTransition = statusIdx <= currentIdx + 1 && order.status !== 'cancelled' && order.status !== 'delivered';
                                  return (
                                    <button
                                      key={status}
                                      disabled={!canTransition || saving === order._id}
                                      onClick={() => updateStatus(order._id, status)}
                                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                                        order.status === status
                                          ? 'bg-primary text-white'
                                          : canTransition
                                            ? 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                      }`}
                                    >
                                      {status}
                                    </button>
                                  );
                                })}
                                {order.status !== 'cancelled' && (
                                  <button
                                    onClick={() => updateStatus(order._id, 'cancelled')}
                                    disabled={saving === order._id}
                                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-violet-100 text-red-700 hover:bg-red-200 transition-colors"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-900 mb-2">Tracking Number</h4>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  defaultValue={order.trackingNumber || ''}
                                  onBlur={(e) => { if (e.target.value !== (order.trackingNumber || '')) updateTracking(order._id, e.target.value); }}
                                  placeholder="Enter tracking number"
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                />
                              </div>
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-900 mb-2">Shipping Address</h4>
                              {order.shippingAddress ? (
                                <div className="text-sm text-gray-600">
                                  <p>{order.shippingAddress.fullName}</p>
                                  <p>{order.shippingAddress.phone}</p>
                                  <p>{order.shippingAddress.address}, {order.shippingAddress.wilaya}</p>
                                  <p>{order.shippingAddress.city} {order.shippingAddress.zipCode}</p>
                                </div>
                              ) : (
                                <p className="text-sm text-gray-400">No address</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">No orders found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
