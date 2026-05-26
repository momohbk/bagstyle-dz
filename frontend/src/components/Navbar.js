import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiSearch, FiShoppingCart, FiUser, FiHeart, FiLogOut, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { t, changeLang, getCurrentLang } from '../i18n/i18n';
import API from '../utils/axios';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentLang, setCurrentLangState] = useState(getCurrentLang());
  const catRef = useRef(null);
  const userRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    API.get('/categories').then(res => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const handler = () => setCurrentLangState(getCurrentLang());
    window.addEventListener('languagechange', handler);
    return () => window.removeEventListener('languagechange', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm('');
    }
  };

  const switchLang = (lang) => {
    changeLang(lang);
    setCurrentLangState(lang);
  };

  const navLinks = [
    { label: t('nav.home'), path: '/' },
    { label: t('nav.products'), path: '/products' },
    { label: t('nav.flashSales'), path: '/products?flashSale=true' },
    { label: t('nav.faq'), path: '/faq' },
    { label: t('nav.contact'), path: '/contact' },
    { label: t('nav.trackOrder'), path: '/order-status' },
  ];

  const langs = ['fr', 'en', 'ar'];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="text-2xl font-bold" style={{ color: '#7C3AED' }}>
                BagStyle DZ
              </Link>
              <div className="hidden lg:flex items-center gap-6">
                {navLinks.map(link => (
                  <Link key={link.path} to={link.path} className="text-gray-700 hover:text-[#7C3AED] text-sm font-medium transition-colors">
                    {link.label}
                  </Link>
                ))}
                <div ref={catRef} className="relative">
                  <button onClick={() => setCatOpen(!catOpen)} className="flex items-center gap-1 text-gray-700 hover:text-[#7C3AED] text-sm font-medium transition-colors">
                    {t('nav.categories')} <FiChevronDown className={`w-3 h-3 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {catOpen && (
                    <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2 z-50">
                      {categories.map(cat => (
                        <Link key={cat._id} to={`/products?category=${cat.slug || cat._id}`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#7C3AED]" onClick={() => setCatOpen(false)}>
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 border-r pr-3">
                {langs.map(l => (
                  <button key={l} onClick={() => switchLang(l)} className={`text-xs font-semibold px-1.5 py-0.5 rounded transition-colors ${currentLang === l ? 'bg-[#7C3AED] text-white' : 'text-gray-500 hover:text-[#7C3AED]'}`}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>

              <div ref={searchRef} className="relative">
                <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 text-gray-700 hover:text-[#7C3AED] transition-colors">
                  <FiSearch className="w-5 h-5" />
                </button>
                {searchOpen && (
                  <form onSubmit={handleSearch} className="absolute top-full right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border p-3 z-50">
                    <div className="flex gap-2">
                      <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder={t('nav.searchPlaceholder') || 'Search...'} className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-600" autoFocus />
                      <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-lg text-sm font-medium hover:bg-violet-700 transition-colors">
                        <FiSearch className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <Link to="/cart" className="relative p-2 text-gray-700 hover:text-[#7C3AED] transition-colors">
                <FiShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#7C3AED] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div ref={userRef} className="relative">
                  <button onClick={() => setUserOpen(!userOpen)} className="flex items-center gap-1 p-2 text-gray-700 hover:text-[#7C3AED] transition-colors">
                    <FiUser className="w-5 h-5" />
                    <span className="hidden md:block text-sm font-medium">{user.name?.split(' ')[0]}</span>
                    <FiChevronDown className={`w-3 h-3 transition-transform ${userOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {userOpen && (
                    <div className="absolute top-full right-0 mt-2 w-52 bg-white rounded-lg shadow-lg border py-2 z-50">
                      <div className="px-4 py-2 border-b">
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                      <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#7C3AED]" onClick={() => setUserOpen(false)}>
                        <FiUser className="w-4 h-4" /> {t('nav.profile')}
                      </Link>
                      <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#7C3AED]" onClick={() => setUserOpen(false)}>
                        <FiShoppingCart className="w-4 h-4" /> {t('nav.orders')}
                      </Link>
                      <Link to="/wishlist" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#7C3AED]" onClick={() => setUserOpen(false)}>
                        <FiHeart className="w-4 h-4" /> {t('nav.wishlist')}
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#7C3AED]" onClick={() => setUserOpen(false)}>
                          <FiChevronDown className="w-4 h-4" /> {t('nav.admin')}
                        </Link>
                      )}
                      <div className="border-t mt-1 pt-1">
                        <button onClick={() => { logout(); setUserOpen(false); navigate('/'); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-violet-600 hover:bg-violet-50 transition-colors">
                          <FiLogOut className="w-4 h-4" /> {t('nav.logout')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-[#7C3AED] transition-colors">
                    {t('nav.login')}
                  </Link>
                  <Link to="/register" className="px-4 py-2 text-sm font-medium text-white bg-[#7C3AED] rounded-lg hover:bg-violet-700 transition-colors">
                    {t('nav.register')}
                  </Link>
                </div>
              )}

              <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 text-gray-700 hover:text-[#7C3AED] transition-colors">
                <FiMenu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] bg-white">
          <div className="flex items-center justify-between p-4 border-b">
            <Link to="/" className="text-2xl font-bold" style={{ color: '#7C3AED' }} onClick={() => setMobileOpen(false)}>
              De Iraha
            </Link>
            <button onClick={() => setMobileOpen(false)} className="p-2 text-gray-700">
              <FiX className="w-6 h-6" />
            </button>
          </div>
          <div className="p-4 space-y-1">
            {navLinks.map(link => (
              <Link key={link.path} to={link.path} className="block px-4 py-3 text-gray-700 hover:text-[#7C3AED] hover:bg-gray-50 rounded-lg text-base font-medium" onClick={() => setMobileOpen(false)}>
                {link.label}
              </Link>
            ))}
            <div className="px-4 py-3">
              <p className="text-sm font-semibold text-gray-500 mb-2">{t('nav.categories')}</p>
              <div className="space-y-1 pl-2">
                {categories.map(cat => (
                  <Link key={cat._id} to={`/products?category=${cat.slug || cat._id}`} className="block py-2 text-sm text-gray-600 hover:text-[#7C3AED]" onClick={() => setMobileOpen(false)}>
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="border-t pt-4 mt-4 px-4">
              <p className="text-sm font-semibold text-gray-500 mb-2">{t('nav.language') || 'Language'}</p>
              <div className="flex gap-2">
                {langs.map(l => (
                  <button key={l} onClick={() => switchLang(l)} className={`px-3 py-1.5 text-xs font-semibold rounded ${currentLang === l ? 'bg-[#7C3AED] text-white' : 'bg-gray-100 text-gray-600'}`}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="border-t pt-4 mt-4 px-4">
              {user ? (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                  <Link to="/profile" className="block py-2 text-sm text-gray-600 hover:text-[#7C3AED]" onClick={() => setMobileOpen(false)}>{t('nav.profile')}</Link>
                  <Link to="/orders" className="block py-2 text-sm text-gray-600 hover:text-[#7C3AED]" onClick={() => setMobileOpen(false)}>{t('nav.orders')}</Link>
                  <Link to="/wishlist" className="block py-2 text-sm text-gray-600 hover:text-[#7C3AED]" onClick={() => setMobileOpen(false)}>{t('nav.wishlist')}</Link>
                  {isAdmin && <Link to="/admin" className="block py-2 text-sm text-gray-600 hover:text-[#7C3AED]" onClick={() => setMobileOpen(false)}>{t('nav.admin')}</Link>}
                  <button onClick={() => { logout(); setMobileOpen(false); navigate('/'); }} className="block py-2 text-sm text-violet-600 font-medium">{t('nav.logout')}</button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Link to="/login" className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg" onClick={() => setMobileOpen(false)}>
                    {t('nav.login')}
                  </Link>
                  <Link to="/register" className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-white bg-[#7C3AED] rounded-lg" onClick={() => setMobileOpen(false)}>
                    {t('nav.register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
