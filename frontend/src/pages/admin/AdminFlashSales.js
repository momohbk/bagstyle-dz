import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import API from '../../utils/axios';

const AdminFlashSales = () => {
  const [flashSales, setFlashSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    product: '', discountPercent: '', startDate: '', endDate: '', active: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fsRes, prodRes] = await Promise.all([
          API.get('/flash-sales'),
          API.get('/products'),
        ]);
        setFlashSales(fsRes.data?.flashSales || fsRes.data || []);
        setProducts(prodRes.data?.products || prodRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const resetForm = () => {
    setForm({ product: '', discountPercent: '', startDate: '', endDate: '', active: true });
    setEditing(null);
  };

  const openEdit = (fs) => {
    setForm({
      product: fs.product?._id || fs.product || '',
      discountPercent: fs.discountPercent || '',
      startDate: fs.startDate ? fs.startDate.slice(0, 16) : '',
      endDate: fs.endDate ? fs.endDate.slice(0, 16) : '',
      active: fs.active !== false,
    });
    setEditing(fs);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        discountPercent: Number(form.discountPercent),
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      };
      if (editing) {
        const { data } = await API.put(`/flash-sales/${editing._id}`, payload);
        setFlashSales(prev => prev.map(f => f._id === editing._id ? (data?.flashSale || data) : f));
      } else {
        const { data } = await API.post('/flash-sales', payload);
        setFlashSales(prev => [...prev, data?.flashSale || data]);
      }
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this flash sale?')) return;
    try {
      await API.delete(`/flash-sales/${id}`);
      setFlashSales(prev => prev.filter(f => f._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleActive = async (id, current) => {
    try {
      await API.put(`/flash-sales/${id}`, { active: !current });
      setFlashSales(prev => prev.map(f => f._id === id ? { ...f, active: !current } : f));
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Flash Sales</h1>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors">
          <FiPlus className="w-4 h-4" /> Add Flash Sale
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Product</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Discount %</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Start Date</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">End Date</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {flashSales.map(fs => (
              <tr key={fs._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{fs.product?.name || 'Unknown'}</td>
                <td className="px-4 py-3 font-bold text-primary">{fs.discountPercent}%</td>
                <td className="px-4 py-3 text-gray-600">{formatDate(fs.startDate)}</td>
                <td className="px-4 py-3 text-gray-600">{formatDate(fs.endDate)}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActive(fs._id, fs.active)}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${
                      fs.active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {fs.active !== false ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(fs)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(fs._id)} className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {flashSales.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">No flash sales found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 pb-10">
          <div className="absolute inset-0 bg-black/50" onClick={() => { setShowModal(false); resetForm(); }} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit Flash Sale' : 'Add Flash Sale'}</h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none">
                  <option value="">Select product</option>
                  {products.map(p => (
                    <option key={p._id} value={p._id}>{p.name} - {p.price} DZD</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Discount %</label>
                <input type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} required min="1" max="100" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="rounded border-gray-300 text-primary focus:ring-primary" />
                Active
              </label>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-6 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors">
                  {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFlashSales;
