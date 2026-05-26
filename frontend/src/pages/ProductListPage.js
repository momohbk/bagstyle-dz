import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiSearch, FiSliders, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import API from '../utils/axios';
import { t, getCurrentLang } from '../i18n/i18n';
import { ProductCard, LoadingSpinner } from '../components';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price Low-High' },
  { value: 'price_desc', label: 'Price High-Low' },
  { value: 'rating', label: 'Best Rating' },
  { value: 'sold', label: 'Best Selling' },
];

const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under 1000 DA', min: '', max: '1000' },
  { label: '1000 - 3000 DA', min: '1000', max: '3000' },
  { label: '3000 - 5000 DA', min: '3000', max: '5000' },
  { label: 'Over 5000 DA', min: '5000', max: '' },
];

const ProductListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const lang = getCurrentLang();

  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const pageParam = parseInt(searchParams.get('page')) || 1;
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParam);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSearchInput(searchParam);
  }, [searchParam]);

  const updateParams = useCallback((updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) {
        newParams.delete(key);
      } else if (key === 'page' && value === 1) {
        newParams.delete(key);
      } else {
        newParams.set(key, value);
      }
    });
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { page: pageParam, limit: 12 };
        if (categoryParam) params.category = categoryParam;
        if (searchParam) params.search = searchParam;
        if (sortParam) params.sort = sortParam;
        if (minPriceParam) params.minPrice = minPriceParam;
        if (maxPriceParam) params.maxPrice = maxPriceParam;

        const { data } = await API.get('/products', { params });
        setProducts(data?.products || data || []);
        setTotalProducts(data?.total || data?.totalProducts || 0);
        setTotalPages(data?.totalPages || data?.pages || 1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const { data } = await API.get('/categories');
        setCategories(data?.categories || data || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchProducts();
    fetchCategories();
  }, [categoryParam, searchParam, sortParam, pageParam, minPriceParam, maxPriceParam]);

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput, page: 1 });
  };

  const handleSort = (value) => {
    updateParams({ sort: value, page: 1 });
  };

  const handleCategory = (catId) => {
    updateParams({ category: catId || '', page: 1 });
  };

  const handlePriceRange = (min, max) => {
    updateParams({ minPrice: min, maxPrice: max, page: 1 });
  };

  const handlePageChange = (page) => {
    updateParams({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchInput('');
  };

  const hasActiveFilters = categoryParam || searchParam || minPriceParam || maxPriceParam;

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, pageParam - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    pages.push(
      <button
        key="prev"
        onClick={() => handlePageChange(pageParam - 1)}
        disabled={pageParam === 1}
        className="p-2 rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <FiChevronLeft className="w-4 h-4" />
      </button>
    );

    if (start > 1) {
      pages.push(
        <button key={1} onClick={() => handlePageChange(1)} className="px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
          1
        </button>
      );
      if (start > 2) {
        pages.push(<span key="dots1" className="px-2 text-gray-400">...</span>);
      }
    }

    for (let i = start; i <= end; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
            i === pageParam
              ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          {i}
        </button>
      );
    }

    if (end < totalPages) {
      if (end < totalPages - 1) {
        pages.push(<span key="dots2" className="px-2 text-gray-400">...</span>);
      }
      pages.push(
        <button key={totalPages} onClick={() => handlePageChange(totalPages)} className="px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
          {totalPages}
        </button>
      );
    }

    pages.push(
      <button
        key="next"
        onClick={() => handlePageChange(pageParam + 1)}
        disabled={pageParam === totalPages}
        className="p-2 rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <FiChevronRight className="w-4 h-4" />
      </button>
    );

    return (
      <div className="flex items-center justify-center gap-2 mt-8">
        {pages}
      </div>
    );
  };

  const sidebarContent = (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={t('products.search')}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
        />
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      </form>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">{t('products.categories')}</h3>
        <div className="space-y-1">
          <button
            onClick={() => handleCategory('')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              !categoryParam ? 'bg-[#7C3AED]/10 text-[#7C3AED] font-medium' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            {t('products.allCategories')}
          </button>
          {categories.map(cat => (
            <button
              key={cat._id}
              onClick={() => handleCategory(cat._id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                categoryParam === cat._id ? 'bg-[#7C3AED]/10 text-[#7C3AED] font-medium' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">{t('products.priceRange')}</h3>
        <div className="space-y-1">
          {PRICE_RANGES.map((range, idx) => (
            <button
              key={idx}
              onClick={() => handlePriceRange(range.min, range.max)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                minPriceParam === String(range.min) && maxPriceParam === String(range.max)
                  ? 'bg-[#7C3AED]/10 text-[#7C3AED] font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="hidden lg:block w-64 flex-shrink-0">
          {sidebarContent}
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('products.title')}</h1>
              <p className="text-sm text-gray-500 mt-1">
                {totalProducts} {t('products.results')}
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="ml-2 text-[#7C3AED] hover:underline">
                    {t('products.clearFilters')}
                  </button>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <FiSliders className="w-4 h-4" />
                {t('products.filters')}
              </button>
              <select
                value={sortParam}
                onChange={(e) => handleSort(e.target.value)}
                className="border border-gray-300 rounded-lg text-sm px-3 py-2.5 focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner message={t('products.loading')} />
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <FiSearch className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('products.noResults')}</h3>
              <p className="text-sm text-gray-500 mb-4">{t('products.tryDifferent')}</p>
              <button onClick={clearFilters} className="px-6 py-2.5 bg-[#7C3AED] text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors">
                {t('products.clearFilters')}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map(product => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              {renderPagination()}
            </>
          )}
        </div>
      </div>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFilterOpen(false)} />
          <div className="absolute top-0 left-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">{t('products.filters')}</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              {sidebarContent}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductListPage;
