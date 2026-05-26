import React, { useState, useEffect } from 'react';
import { FiPlus, FiSave } from 'react-icons/fi';
import API from '../../utils/axios';

const ZONES = ['A', 'B', 'C', 'D'];

const AdminWilayas = () => {
  const [wilayas, setWilayas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newWilaya, setNewWilaya] = useState({ name: '', zone: 'A', deliveryFee: '', deliveryDays: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const fetchWilayas = async () => {
      try {
        const { data } = await API.get('/wilayas');
        setWilayas(data?.wilayas || data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWilayas();
  }, []);

  const updateField = (id, field, value) => {
    setWilayas(prev => prev.map(w => w._id === id ? { ...w, [field]: value } : w));
  };

  const saveWilaya = async (id) => {
    setSaving(id);
    try {
      const wilaya = wilayas.find(w => w._id === id);
      await API.put(`/wilayas/${id}`, {
        zone: wilaya.zone,
        deliveryFee: Number(wilaya.deliveryFee),
        deliveryDays: Number(wilaya.deliveryDays),
      });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(null);
    }
  };

  const toggleZone = (id, currentZone) => {
    const idx = ZONES.indexOf(currentZone);
    const nextZone = ZONES[(idx + 1) % ZONES.length];
    updateField(id, 'zone', nextZone);
  };

  const createWilaya = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await API.post('/wilayas', {
        name: newWilaya.name,
        zone: newWilaya.zone,
        deliveryFee: Number(newWilaya.deliveryFee),
        deliveryDays: Number(newWilaya.deliveryDays),
      });
      setWilayas(prev => [...prev, data?.wilaya || data]);
      setNewWilaya({ name: '', zone: 'A', deliveryFee: '', deliveryDays: '' });
      setShowAdd(false);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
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
        <h1 className="text-2xl font-bold text-gray-900">Wilayas</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors">
          <FiPlus className="w-4 h-4" /> Add Wilaya
        </button>
      </div>

      {showAdd && (
        <form onSubmit={createWilaya} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">New Wilaya</h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <input type="text" value={newWilaya.name} onChange={(e) => setNewWilaya({ ...newWilaya, name: e.target.value })} placeholder="Wilaya name" required className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
            <select value={newWilaya.zone} onChange={(e) => setNewWilaya({ ...newWilaya, zone: e.target.value })} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none">
              {ZONES.map(z => <option key={z} value={z}>Zone {z}</option>)}
            </select>
            <input type="number" value={newWilaya.deliveryFee} onChange={(e) => setNewWilaya({ ...newWilaya, deliveryFee: e.target.value })} placeholder="Delivery fee" required min="0" className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
            <input type="number" value={newWilaya.deliveryDays} onChange={(e) => setNewWilaya({ ...newWilaya, deliveryDays: e.target.value })} placeholder="Delivery days" required min="1" className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
            <button type="submit" disabled={creating} className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors">
              {creating ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Wilaya</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Zone</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Delivery Fee (DZD)</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Delivery Days</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {wilayas.map(wilaya => (
              <tr key={wilaya._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{wilaya.name}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleZone(wilaya._id, wilaya.zone)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      wilaya.zone === 'A' ? 'bg-green-100 text-green-700' :
                      wilaya.zone === 'B' ? 'bg-blue-100 text-blue-700' :
                      wilaya.zone === 'C' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-violet-100 text-red-700'
                    }`}
                  >
                    Zone {wilaya.zone}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    value={wilaya.deliveryFee}
                    onChange={(e) => updateField(wilaya._id, 'deliveryFee', e.target.value)}
                    className="w-32 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    value={wilaya.deliveryDays}
                    onChange={(e) => updateField(wilaya._id, 'deliveryDays', e.target.value)}
                    className="w-24 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => saveWilaya(wilaya._id)}
                    disabled={saving === wilaya._id}
                    className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white text-xs font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors ml-auto"
                  >
                    <FiSave className="w-3.5 h-3.5" /> {saving === wilaya._id ? 'Saving...' : 'Save'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminWilayas;
