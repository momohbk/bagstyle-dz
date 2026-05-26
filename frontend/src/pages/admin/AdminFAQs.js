import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import API from '../../utils/axios';

const CATEGORY_COLORS = {
  shipping: 'bg-blue-100 text-blue-700',
  payment: 'bg-green-100 text-green-700',
  returns: 'bg-purple-100 text-purple-700',
  product: 'bg-orange-100 text-orange-700',
  account: 'bg-teal-100 text-teal-700',
  other: 'bg-gray-100 text-gray-700',
};

const CATEGORIES = ['shipping', 'payment', 'returns', 'product', 'account', 'other'];

const AdminFAQs = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    category: 'shipping', question: '', answer: '',
    questionAr: '', answerAr: '', questionFr: '', answerFr: '', order: '',
  });

  useEffect(() => {
    const fetchFAQs = async () => {
      try {
        const { data } = await API.get('/faqs');
        setFaqs(data?.faqs || data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFAQs();
  }, []);

  const resetForm = () => {
    setForm({ category: 'shipping', question: '', answer: '', questionAr: '', answerAr: '', questionFr: '', answerFr: '', order: '' });
    setEditing(null);
  };

  const openEdit = (faq) => {
    setForm({
      category: faq.category || 'shipping',
      question: faq.question || '',
      answer: faq.answer || '',
      questionAr: faq.questionAr || '',
      answerAr: faq.answerAr || '',
      questionFr: faq.questionFr || '',
      answerFr: faq.answerFr || '',
      order: faq.order || '',
    });
    setEditing(faq);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editing) {
        const { data } = await API.put(`/faqs/${editing._id}`, payload);
        setFaqs(prev => prev.map(f => f._id === editing._id ? (data?.faq || data) : f));
      } else {
        const { data } = await API.post('/faqs', payload);
        setFaqs(prev => [...prev, data?.faq || data]);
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
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await API.delete(`/faqs/${id}`);
      setFaqs(prev => prev.filter(f => f._id !== id));
    } catch (err) {
      console.error(err);
    }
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
        <h1 className="text-2xl font-bold text-gray-900">FAQs</h1>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors">
          <FiPlus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Category</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Question</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Answer</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Order</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {faqs.map(faq => (
              <tr key={faq._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[faq.category] || 'bg-gray-100 text-gray-700'}`}>{faq.category}</span>
                </td>
                <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{faq.question}</td>
                <td className="px-4 py-3 text-gray-600 max-w-sm truncate">{faq.answer}</td>
                <td className="px-4 py-3 text-gray-600">{faq.order || '-'}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(faq)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(faq._id)} className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {faqs.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-12 text-gray-500">No FAQs found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 pb-10">
          <div className="absolute inset-0 bg-black/50" onClick={() => { setShowModal(false); resetForm(); }} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit FAQ' : 'Add FAQ'}</h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none">
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
                  <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                <input type="text" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                <textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} required rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Question (Arabic)</label>
                <input type="text" value={form.questionAr} onChange={(e) => setForm({ ...form, questionAr: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Answer (Arabic)</label>
                <textarea value={form.answerAr} onChange={(e) => setForm({ ...form, answerAr: e.target.value })} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Question (French)</label>
                <input type="text" value={form.questionFr} onChange={(e) => setForm({ ...form, questionFr: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Answer (French)</label>
                <textarea value={form.answerFr} onChange={(e) => setForm({ ...form, answerFr: e.target.value })} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-6 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors">
                  {saving ? 'Saving...' : editing ? 'Update FAQ' : 'Create FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFAQs;
