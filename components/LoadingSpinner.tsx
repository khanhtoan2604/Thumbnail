
import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col justify-center items-center h-full space-y-4">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
      <p className="text-lg text-gray-300">AI đang sáng tạo, vui lòng chờ...</p>
      <p className="text-sm text-gray-500">Quá trình này có thể mất một vài phút.</p>
    </div>
  );
};
   