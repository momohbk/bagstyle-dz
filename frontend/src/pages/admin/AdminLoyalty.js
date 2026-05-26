import React, { useState, useEffect } from 'react';
import { FiSave } from 'react-icons/fi';
import API from '../../utils/axios';

const AdminLoyalty = () => {
  const [settings, setSettings] = useState({
    pointsPerDZD: '',
    pointsRequired: '',
    discountValueDZD: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await API.get('/loyalty/settings');
        const s = data?.settings || data;
        if (s) {
          setSettings({
            pointsPerDZD: s.pointsPerDZD || '',
            pointsRequired: s.pointsRequired || '',
            discountValueDZD: s.discountValueDZD || '',
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await API.put('/loyalty/settings', {
        pointsPerDZD: Number(settings.pointsPerDZD),
        pointsRequired: Number(settings.pointsRequired),
        discountValueDZD: Number(settings.discountValueDZD),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Loyalty Program Settings</h1>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-lg">
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Points per DZD spent</label>
            <input type="number" value={settings.pointsPerDZD} onChange={(e) => setSettings({ ...settings, pointsPerDZD: e.target.value })} required min="0" step="0.01" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
            <p className="text-xs text-gray-400 mt-1">How many loyalty points a customer earns per 1 DZD spent.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Points required for discount</label>
            <input type="number" value={settings.pointsRequired} onChange={(e) => setSettings({ ...settings, pointsRequired: e.target.value })} required min="1" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
            <p className="text-xs text-gray-400 mt-1">Minimum points needed to redeem a discount.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discount value (DZD)</label>
            <input type="number" value={settings.discountValueDZD} onChange={(e) => setSettings({ ...settings, discountValueDZD: e.target.value })} required min="0" step="0.01" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
            <p className="text-xs text-gray-400 mt-1">Discount amount in DZD when redeeming points.</p>
          </div>
          <div className="pt-2">
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors">
              <FiSave className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
            </button>
            {saved && <p className="text-sm text-green-600 mt-2">Settings saved successfully!</p>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLoyalty;
