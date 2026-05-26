import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiHome, FiBox, FiShoppingBag, FiMapPin, FiMessageSquare, FiTag, FiBarChart2, FiSettings, FiMenu, FiX, FiLogOut, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getCurrentLang, changeLang } from '../i18n/i18n';

const sidebarLinks = [
  { to: '/admin', icon: FiHome, label: 'Dashboard' },
  { to: '/admin/products', icon: FiBox, label: 'Products' },
  { to: '/admin/orders', icon: FiShoppingBag, label: 'Orders' },
  { to: '/admin/wilayas', icon: FiMapPin, label: 'Wilayas' },
  { to: '/admin/faqs', icon: FiMessageSquare, label: 'FAQs' },
  { to: '/admin/flash-sales', icon: FiTag, label: 'Flash Sales' },
  { to: '/admin/reports', icon: FiBarChart2, label: 'Reports' },
  { to: '/admin/loyalty', icon: FiSettings, label: 'Loyalty' },
];

const AdminLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const currentLang = getCurrentLang();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex" dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
      <div className={`fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:static lg:z-auto`}>
        <div className="flex items-center justify-between p-4 border-b">
          <Link to="/admin" className="text-2xl font-bold text-primary">De Iraha</Link>
          <button className="lg:hidden p-1" onClick={() => setSidebarOpen(false)}><FiX size={24} /></button>
        </div>
        <nav className="p-4 space-y-1">
          {sidebarLinks.map(link => {
            const isActive = location.pathname === link.to || (link.to !== '/admin' && location.pathname.startsWith(link.to));
            return (
              <Link key={link.to} to={link.to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'}`} onClick={() => setSidebarOpen(false)}>
                <link.icon size={18} />
                <span className="text-sm font-medium">{link.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-4 left-0 right-0 px-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-3 px-3 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg w-full text-sm font-medium mb-2">
            <FiHome size={18} />
            <span>View Store</span>
          </button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 text-violet-600 hover:bg-violet-50 rounded-lg w-full text-sm font-medium">
            <FiLogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 min-h-screen">
        <header className="bg-white shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <button className="lg:hidden p-1" onClick={() => setSidebarOpen(true)}><FiMenu size={24} /></button>
              <h1 className="text-xl font-semibold text-gray-800">{title || 'Dashboard'}</h1>
            </div>
            <div className="flex items-center gap-3">
              <select value={currentLang} onChange={(e) => changeLang(e.target.value)} className="text-sm border rounded px-2 py-1">
                <option value="fr">FR</option>
                <option value="en">EN</option>
                <option value="ar">AR</option>
              </select>
              <div className="text-sm text-gray-600">{user?.name}</div>
            </div>
          </div>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
