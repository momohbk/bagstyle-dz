import React, { useState } from 'react';
import { FiStar } from 'react-icons/fi';

const StarRating = ({ rating = 0, onRate, readonly = true }) => {
  const [hovered, setHovered] = useState(0);

  const handleClick = (val) => {
    if (!readonly && onRate) {
      onRate(val);
    }
  };

  const displayRating = readonly ? rating : (hovered || rating);

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.floor(displayRating);
        const half = !filled && star === Math.ceil(displayRating) && displayRating % 1 >= 0.5;
        return (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => handleClick(star)}
            onMouseEnter={() => !readonly && setHovered(star)}
            onMouseLeave={() => !readonly && setHovered(0)}
            className={`${readonly ? 'cursor-default' : 'cursor-pointer'} transition-colors`}
          >
            {half ? (
              <span className="relative inline-block w-5 h-5">
                <FiStar className="absolute w-5 h-5 text-gray-300" />
                <FiStar className="absolute w-5 h-5 fill-yellow-400 text-yellow-400" style={{ clipPath: 'inset(0 50% 0 0)' }} />
              </span>
            ) : (
              <FiStar
                className={`w-5 h-5 transition-colors ${
                  filled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
