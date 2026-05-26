import React, { useState, useEffect } from 'react';
import { FiBox, FiShoppingBag, FiDollarSign, FiUsers, FiPackage, FiAlertTriangle } from 'react-icons/fi';
import API from '../../utils/axios';

const STATUS_COLORS = {
  pending: 'bg-gray-100 text-gray-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-yellow-100 text-yellow-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-violet-100 text-red-700',
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({ products: 0, orders: 0, revenue: 0, users: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, productsRes, lowStockRes] = await Promise.all([
          API.get('/orders/admin'),
          API.get('/products'),
          API.get('/products/low-stock'),
        ]);

        const orders = ordersRes.data?.orders || ordersRes.data || [];
        const products = productsRes.data?.products || productsRes.data || [];

        setStats({
          products: products.length,
          orders: orders.length,
          revenue: orders.reduce((sum, o) => sum + (o.total || 0), 0),
          users: [...new Set(orders.filter(o => o.user).map(o => o.user._id || o.user))].length,
        });

        setRecentOrders(orders.slice(0, 5));
        setLowStock(lowStockRes.data?.products || lowStockRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatPrice = (val) => new Intl.NumberFormat('en-US').format(val);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-16">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Products', value: stats.products, icon: FiBox, color: 'bg-blue-500' },
    { label: 'Total Orders', value: stats.orders, icon: FiShoppingBag, color: 'bg-purple-500' },
    { label: 'Total Revenue', value: `${formatPrice(stats.revenue)} DZD`, icon: FiDollarSign, color: 'bg-green-500' },
    { label: 'Total Users', value: stats.users, icon: FiUsers, color: 'bg-orange-500' },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg ${card.color} bg-opacity-10 flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${card.color.replace('bg-', 'text-')}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
          </div>
          <div className="p-6">
            {recentOrders.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div key={order._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <FiPackage className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{order.orderNumber || `#${order._id?.slice(-6)}`}</p>
                        <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>{order.status}</span>
                      <span className="text-sm font-bold text-primary">{formatPrice(order.total)} DZD</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Low Stock Alerts</h2>
          </div>
          <div className="p-6">
            {lowStock.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No low stock items</p>
            ) : (
              <div className="space-y-3">
                {lowStock.map((product) => (
                  <div key={product._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <FiAlertTriangle className="w-4 h-4 text-violet-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">{product.category?.name || 'Uncategorized'}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-bold px-3 py-1 rounded-lg ${product.stock === 0 ? 'bg-violet-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>{product.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
