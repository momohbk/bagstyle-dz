import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { t } from '../i18n/i18n';

const HeroBanner = () => {
  return (
    <div className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#7C3AED] overflow-hidden">
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0" style={{
        backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(124,58,237,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(245,158,11,0.1) 0%, transparent 50%)'
      }} />
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 leading-tight tracking-tight">
              {t('home.heroTitle')}
            </h1>
            <p className="text-lg md:text-xl text-violet-200 mb-8 max-w-xl font-light">
              {t('home.heroSubtitle')}
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-amber-400 text-gray-900 font-bold rounded-lg hover:bg-amber-300 transition-colors shadow-lg group"
            >
              {t('home.shopNow')}
              <FiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
