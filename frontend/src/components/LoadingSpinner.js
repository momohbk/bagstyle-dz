import React from 'react';
import { FiLoader } from 'react-icons/fi';

const LoadingSpinner = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <FiLoader className="w-8 h-8 text-[#7C3AED] animate-spin" />
      {message && (
        <p className="mt-3 text-sm text-gray-500">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
