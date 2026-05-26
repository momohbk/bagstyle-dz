import React, { useState, useEffect } from 'react';
import { FiUser, FiStar, FiGift, FiSave } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { t, getCurrentLang } from '../i18n/i18n';
import API from '../utils/axios';
import { toast } from 'react-toastify';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const lang = getCurrentLang();

  const [activeTab, setActiveTab] = useState('info');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    wilaya: '',
    commune: '',
  });
  const [wilayas, setWilayas] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loyalty, setLoyalty] = useState(null);
  const [loadingLoyalty, setLoadingLoyalty] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        wilaya: user.wilaya || '',
        commune: user.commune || '',
      });
    }
  }, [user]);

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
    if (activeTab === 'loyalty' && !loyalty) {
      const loadLoyalty = async () => {
        setLoadingLoyalty(true);
        try {
          const { data } = await API.get('/loyalty');
          setLoyalty(data?.loyalty || data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoadingLoyalty(false);
        }
      };
      loadLoyalty();
    }
  }, [activeTab, loyalty]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        address: form.address,
        wilaya: form.wilaya,
        commune: form.commune,
      });
      toast.success(t('profile.updateSuccess'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  const tabs = [
    { key: 'info', label: t('profile.title'), icon: FiUser },
    { key: 'loyalty', label: t('profile.loyaltyPoints'), icon: FiStar },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('profile.title')}</h1>

      <div className="flex gap-1 mb-8 bg-gray-100 rounded-xl p-1 w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white text-[#7C3AED] shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'info' && (
        <form onSubmit={handleSubmit}>
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('profile.name')}</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('profile.email')}</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  disabled
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('profile.phone')}</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('profile.wilaya')}</label>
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
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('profile.commune')}</label>
                <input
                  type="text"
                  name="commune"
                  value={form.commune}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('profile.address')}</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-violet-700 disabled:opacity-50 transition-colors shadow-lg shadow-violet-200"
              >
                <FiSave className="w-4 h-4" />
                {saving ? t('common.loading') : t('profile.save')}
              </button>
            </div>
          </div>
        </form>
      )}

      {activeTab === 'loyalty' && (
        <div className="space-y-6">
          {loadingLoyalty ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-gray-500">{t('common.loading')}</p>
            </div>
          ) : loyalty ? (
            <>
              <div className="bg-gradient-to-br from-[#7C3AED] to-violet-800 rounded-2xl p-6 sm:p-8 text-white">
                <div className="flex items-center gap-3 mb-2">
                  <FiStar className="w-6 h-6" />
                  <h2 className="text-lg font-bold">{t('profile.loyaltyPoints')}</h2>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-3xl font-bold">{formatPrice(loyalty.points || 0)}</p>
                    <p className="text-sm text-white/80 mt-1">Current Points</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{formatPrice(loyalty.lifetimePoints || 0)}</p>
                    <p className="text-sm text-white/80 mt-1">Lifetime Points</p>
                  </div>
                </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FiGift className="w-5 h-5 text-[#7C3AED]" />
                  <h3 className="text-base font-bold text-gray-900">How Loyalty Points Work</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] mt-1.5 flex-shrink-0" />
                    Earn points on every purchase you make
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] mt-1.5 flex-shrink-0" />
                    Points are calculated based on your order total
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] mt-1.5 flex-shrink-0" />
                    Use points to get discounts on future orders
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] mt-1.5 flex-shrink-0" />
                    Points never expire as long as you remain active
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <div className="text-center py-12 bg-white border border-gray-200 rounded-xl">
              <FiStar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No loyalty data available yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
