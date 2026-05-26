import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';

import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import WishlistPage from './pages/WishlistPage';
import TrackOrderPage from './pages/TrackOrderPage';
import FAQPage from './pages/FAQPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminWilayas from './pages/admin/AdminWilayas';
import AdminFAQs from './pages/admin/AdminFAQs';
import AdminFlashSales from './pages/admin/AdminFlashSales';
import AdminReports from './pages/admin/AdminReports';
import AdminLoyalty from './pages/admin/AdminLoyalty';

const AdminRoute = ({ children, title }) => (
  <ProtectedRoute adminRequired>
    <AdminLayout title={title}>{children}</AdminLayout>
  </ProtectedRoute>
);

const CustomerLayout = ({ children }) => (
  <>
    <Navbar />
    <div className="pt-16 min-h-screen">
      {children}
    </div>
    <Footer />
  </>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <ToastContainer position="top-right" theme="colored" rtl={document.documentElement.dir === 'rtl'} />
          <Routes>
            <Route path="/" element={<CustomerLayout><HomePage /></CustomerLayout>} />
            <Route path="/products" element={<CustomerLayout><ProductListPage /></CustomerLayout>} />
            <Route path="/product/:id" element={<CustomerLayout><ProductDetailPage /></CustomerLayout>} />
            <Route path="/cart" element={<CustomerLayout><CartPage /></CustomerLayout>} />
            <Route path="/checkout" element={<ProtectedRoute><CustomerLayout><CheckoutPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/login" element={<CustomerLayout><LoginPage /></CustomerLayout>} />
            <Route path="/register" element={<CustomerLayout><RegisterPage /></CustomerLayout>} />
            <Route path="/profile" element={<ProtectedRoute><CustomerLayout><ProfilePage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><CustomerLayout><OrdersPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><CustomerLayout><OrderDetailPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/wishlist" element={<ProtectedRoute><CustomerLayout><WishlistPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/order-status" element={<CustomerLayout><TrackOrderPage /></CustomerLayout>} />
            <Route path="/faq" element={<CustomerLayout><FAQPage /></CustomerLayout>} />
            <Route path="/contact" element={<CustomerLayout><ContactPage /></CustomerLayout>} />

            <Route path="/admin" element={<AdminRoute title="Dashboard"><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/products" element={<AdminRoute title="Products"><AdminProducts /></AdminRoute>} />
            <Route path="/admin/orders" element={<AdminRoute title="Orders"><AdminOrders /></AdminRoute>} />
            <Route path="/admin/wilayas" element={<AdminRoute title="Wilayas"><AdminWilayas /></AdminRoute>} />
            <Route path="/admin/faqs" element={<AdminRoute title="FAQs"><AdminFAQs /></AdminRoute>} />
            <Route path="/admin/flash-sales" element={<AdminRoute title="Flash Sales"><AdminFlashSales /></AdminRoute>} />
            <Route path="/admin/reports" element={<AdminRoute title="Reports"><AdminReports /></AdminRoute>} />
            <Route path="/admin/loyalty" element={<AdminRoute title="Loyalty Settings"><AdminLoyalty /></AdminRoute>} />

            <Route path="*" element={<CustomerLayout><NotFoundPage /></CustomerLayout>} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
