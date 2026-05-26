import React, { useState, useEffect } from 'react';
import { FiChevronDown, FiHelpCircle } from 'react-icons/fi';
import API from '../utils/axios';
import { t, getCurrentLang } from '../i18n/i18n';

const CATEGORIES = ['delivery', 'warranty', 'terms', 'general'];

const CATEGORY_COLORS = {
  delivery: 'bg-blue-50 text-blue-700 border-blue-200',
  warranty: 'bg-green-50 text-green-700 border-green-200',
  terms: 'bg-purple-50 text-purple-700 border-purple-200',
  general: 'bg-orange-50 text-orange-700 border-orange-200',
};

const FAQPage = () => {
  const lang = getCurrentLang();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('delivery');
  const [openIds, setOpenIds] = useState(new Set());

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const { data } = await API.get('/faqs');
        setFaqs(data?.faqs || data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const toggleFaq = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = faqs.filter((faq) => {
    const faqCat = (faq.category || '').toLowerCase();
    return faqCat === activeCategory || (!faqCat && activeCategory === 'general');
  });

  const getCategoryLabel = (cat) => {
    const key = `faq.${cat}`;
    const translated = t(key);
    return translated !== key ? translated : cat.charAt(0).toUpperCase() + cat.slice(1);
  };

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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-10">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#7C3AED]/10 flex items-center justify-center">
          <FiHelpCircle className="w-7 h-7 text-[#7C3AED]" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">{t('faq.title')}</h1>
      </div>

      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              activeCategory === cat
                ? CATEGORY_COLORS[cat]
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {getCategoryLabel(cat)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white border border-gray-200 rounded-xl">
          <FiHelpCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No FAQs available for this category</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((faq, idx) => {
            const isOpen = openIds.has(faq._id || idx);
            return (
              <div key={faq._id || idx} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleFaq(faq._id || idx)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="text-sm font-semibold text-gray-900 flex-1">{faq.question || faq.title}</span>
                  <FiChevronDown className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 border-t border-gray-100">
                    <p className="text-sm text-gray-600 mt-3 leading-relaxed">{faq.answer || faq.content}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FAQPage;
