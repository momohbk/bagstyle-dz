import React from 'react';
import { Link } from 'react-router-dom';
import { FiFrown, FiHome } from 'react-icons/fi';

const NotFoundPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-md mx-auto">
        <div className="w-28 h-28 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
          <FiFrown className="w-14 h-14 text-gray-400" />
        </div>
        <h1 className="text-6xl font-black text-gray-200 mb-2">404</h1>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Page not found</h2>
        <p className="text-gray-500 mb-8">The page you are looking for does not exist or has been moved.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-8 py-3 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200"
        >
          <FiHome className="w-5 h-5" />
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
