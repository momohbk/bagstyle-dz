import React, { useState, useEffect } from 'react';
import { FiClock } from 'react-icons/fi';
import { t } from '../i18n/i18n';

const FlashSaleTimer = ({ endDate }) => {
  const calcRemaining = () => {
    if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
    const diff = new Date(endDate).getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return { days, hours, minutes, seconds, ended: false };
  };

  const [remaining, setRemaining] = useState(calcRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(calcRemaining());
    }, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  if (remaining.ended) {
    return (
      <div className="inline-flex items-center gap-1.5 bg-gray-200 text-gray-500 text-xs font-bold px-2.5 py-1 rounded-md">
        <FiClock className="w-3.5 h-3.5" />
        Ended
      </div>
    );
  }

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="inline-flex items-center gap-1 bg-[#7C3AED] text-white text-xs font-bold px-3 py-1.5 rounded-md shadow">
      <FiClock className="w-3.5 h-3.5" />
      <span className="flex items-center gap-1">
        <span className="bg-white/20 px-1.5 py-0.5 rounded min-w-[22px] text-center">{pad(remaining.days)}</span>
        <span>{t('product.days')}</span>
      </span>
      <span>:</span>
      <span className="flex items-center gap-1">
        <span className="bg-white/20 px-1.5 py-0.5 rounded min-w-[22px] text-center">{pad(remaining.hours)}</span>
        <span>{t('product.hours')}</span>
      </span>
      <span>:</span>
      <span className="flex items-center gap-1">
        <span className="bg-white/20 px-1.5 py-0.5 rounded min-w-[22px] text-center">{pad(remaining.minutes)}</span>
        <span>{t('product.mins')}</span>
      </span>
      <span>:</span>
      <span className="flex items-center gap-1">
        <span className="bg-white/20 px-1.5 py-0.5 rounded min-w-[22px] text-center">{pad(remaining.seconds)}</span>
        <span>{t('product.secs')}</span>
      </span>
    </div>
  );
};

export default FlashSaleTimer;
