import React, { useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import API from '../../utils/axios';

const AdminReports = () => {
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(thirtyDaysAgo);
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    setFetched(true);
    try {
      const { data } = await API.get('/orders/sales-report', {
        params: { startDate, endDate },
      });
      setReport(data?.report || data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (!report?.orders?.length) return;
    const headers = ['Order #', 'Customer', 'Date', 'Total', 'Status', 'Payment Method'];
    const rows = report.orders.map(o => [
      o.orderNumber || o._id,
      o.shippingAddress?.fullName || o.user?.name || 'Guest',
      new Date(o.createdAt).toLocaleDateString('en-US'),
      o.total,
      o.status,
      o.paymentMethod,
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${startDate}-to-${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatPrice = (val) => new Intl.NumberFormat('en-US').format(val || 0);

  const dailySales = report?.dailySales || [];
  const maxDaily = Math.max(...dailySales.map(d => d.total), 1);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Sales Report</h1>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
          </div>
          <button onClick={fetchReport} disabled={loading} className="px-6 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors">
            {loading ? 'Loading...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {fetched && !loading && !report && (
        <div className="text-center py-12 text-gray-500">No data available for this date range.</div>
      )}

      {report && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <p className="text-sm text-gray-500 mb-1">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">{formatPrice(report.totalSales)} DZD</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <p className="text-sm text-gray-500 mb-1">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{report.totalOrders || 0}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <p className="text-sm text-gray-500 mb-1">Items Sold</p>
              <p className="text-2xl font-bold text-gray-900">{report.totalItems || 0}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Daily Sales</h2>
              <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                <FiDownload className="w-4 h-4" /> Export CSV
              </button>
            </div>
            <div className="space-y-2">
              {dailySales.map((day, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-24 flex-shrink-0">{day.date}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all"
                      style={{ width: `${(day.total / maxDaily) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-700 w-24 text-right">{formatPrice(day.total)} DZD</span>
                </div>
              ))}
              {dailySales.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No daily sales data</p>
              )}
            </div>
          </div>

          {report.orders?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Orders ({report.orders.length})</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">Order #</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">Customer</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">Date</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">Total</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.orders.map(order => (
                      <tr key={order._id} className="border-b border-gray-100">
                        <td className="px-4 py-3 font-medium text-gray-900">{order.orderNumber || `#${order._id?.slice(-6)}`}</td>
                        <td className="px-4 py-3 text-gray-600">{order.shippingAddress?.fullName || order.user?.name || 'Guest'}</td>
                        <td className="px-4 py-3 text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-US')}</td>
                        <td className="px-4 py-3 font-medium">{formatPrice(order.total)} DZD</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                            order.status === 'cancelled' ? 'bg-violet-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>{order.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminReports;
