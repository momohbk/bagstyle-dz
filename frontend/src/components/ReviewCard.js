import React, { useState } from 'react';
import { FiStar, FiCheck, FiX } from 'react-icons/fi';
import { t } from '../i18n/i18n';

const ReviewCard = ({ review }) => {
  const [lightbox, setLightbox] = useState(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FiStar key={i} className={`w-4 h-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
      );
    }
    return stars;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#7C3AED] text-white flex items-center justify-center text-sm font-bold">
            {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{review.user?.name || 'Anonymous'}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex items-center gap-0.5">{renderStars(review.rating)}</div>
              <span className="text-xs text-gray-500">{formatDate(review.createdAt)}</span>
            </div>
          </div>
        </div>
        {review.verifiedPurchase && (
          <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            <FiCheck className="w-3 h-3" />
            Verified Purchase
          </span>
        )}
      </div>

      {review.comment && (
        <p className="text-sm text-gray-700 leading-relaxed">{review.comment}</p>
      )}

      {review.images && review.images.length > 0 && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {review.images.map((img, idx) => {
            const imgUrl = img.startsWith('http') ? img : `http://localhost:5000${img}`;
            return (
              <button key={idx} onClick={() => setLightbox(imgUrl)} className="w-16 h-16 rounded-lg overflow-hidden border hover:opacity-80 transition-opacity">
                <img src={imgUrl} alt={`Review image ${idx + 1}`} className="w-full h-full object-cover" loading="lazy" />
              </button>
            );
          })}
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <button onClick={() => setLightbox(null)} className="absolute top-4 right-4 text-white p-2 hover:bg-white/20 rounded-lg transition-colors">
            <FiX className="w-6 h-6" />
          </button>
          <img src={lightbox} alt="Review image" className="max-w-full max-h-[80vh] rounded-lg object-contain" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
