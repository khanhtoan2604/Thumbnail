
import React, { useRef } from 'react';
import { UploadIcon } from './IconComponents';

interface ImageUploaderProps {
  label: string;
  onFileSelect: (file: File) => void;
  previewUrl: string | null;
  id: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ label, onFileSelect, previewUrl, id }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileSelect(event.target.files[0]);
    }
  };

  const handleAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">
        {label}
      </label>
      <div
        onClick={handleAreaClick}
        className="mt-1 flex justify-center items-center w-full h-48 px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-indigo-500 transition-colors duration-200 bg-gray-800/50"
      >
        {previewUrl ? (
          <img src={previewUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
        ) : (
          <div className="space-y-1 text-center">
            <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
            <p className="text-sm text-gray-400">
              <span className="font-semibold text-indigo-400">Nhấn để tải ảnh lên</span>
            </p>
            <p className="text-xs text-gray-500">PNG, JPG, WEBP</p>
          </div>
        )}
      </div>
      <input
        ref={fileInputRef}
        id={id}
        name={id}
        type="file"
        className="sr-only"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
      />
    </div>
  );
};
   