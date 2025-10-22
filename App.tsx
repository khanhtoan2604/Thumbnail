
import React, { useState, useCallback } from 'react';
import { ThumbnailFormat } from './types';
import { generateThumbnail } from './services/geminiService';
import { ImageUploader } from './components/ImageUploader';
import { LoadingSpinner } from './components/LoadingSpinner';
import { DownloadIcon, SparklesIcon } from './components/IconComponents';

const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve({ base64, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
  });
};


export default function App() {
  const [personalImage, setPersonalImage] = useState<File | null>(null);
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [personalImagePreview, setPersonalImagePreview] = useState<string | null>(null);
  const [referenceImagePreview, setReferenceImagePreview] = useState<string | null>(null);
  const [title, setTitle] = useState<string>('');
  const [format, setFormat] = useState<ThumbnailFormat>(ThumbnailFormat.YOUTUBE);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handlePersonalImageChange = useCallback((file: File) => {
    setPersonalImage(file);
    if (personalImagePreview) URL.revokeObjectURL(personalImagePreview);
    setPersonalImagePreview(URL.createObjectURL(file));
  }, [personalImagePreview]);

  const handleReferenceImageChange = useCallback((file: File) => {
    setReferenceImage(file);
    if (referenceImagePreview) URL.revokeObjectURL(referenceImagePreview);
    setReferenceImagePreview(URL.createObjectURL(file));
  }, [referenceImagePreview]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!personalImage || !referenceImage || !title) {
      setError('Vui lòng cung cấp đủ ảnh cá nhân, ảnh mẫu và tiêu đề.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const [personalImagePayload, referenceImagePayload] = await Promise.all([
        fileToBase64(personalImage),
        fileToBase64(referenceImage),
      ]);

      const resultBase64 = await generateThumbnail({
        personalImage: personalImagePayload,
        referenceImage: referenceImagePayload,
        title,
        format,
        customPrompt,
      });

      setGeneratedImage(resultBase64);
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const isFormIncomplete = !personalImage || !referenceImage || !title;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Thumbnail by Khánh Toàn
          </h1>
          <p className="mt-2 text-lg text-gray-400">Hotline: 0373934000</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Panel */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ImageUploader
                  id="personal-image"
                  label="1. Tải ảnh cá nhân"
                  onFileSelect={handlePersonalImageChange}
                  previewUrl={personalImagePreview}
                />
                <ImageUploader
                  id="reference-image"
                  label="2. Tải ảnh thumbnail mẫu"
                  onFileSelect={handleReferenceImageChange}
                  previewUrl={referenceImagePreview}
                />
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-300">
                  3. Nhập tiêu đề
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Tiêu đề thumbnail..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300">4. Chọn định dạng</label>
                <div className="mt-2 flex space-x-4">
                  {Object.values(ThumbnailFormat).map((formatOption) => (
                    <label key={formatOption} className="flex items-center">
                      <input
                        type="radio"
                        name="format"
                        value={formatOption}
                        checked={format === formatOption}
                        onChange={() => setFormat(formatOption)}
                        className="h-4 w-4 text-indigo-600 bg-gray-700 border-gray-600 focus:ring-indigo-500"
                      />
                      <span className="ml-2 text-sm text-gray-300">{formatOption}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-300">
                  5. Yêu cầu thêm (tùy chọn)
                </label>
                <textarea
                  id="custom-prompt"
                  rows={3}
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Ví dụ: Thêm sticker hình mũi tên, tông màu chủ đạo là màu xanh..."
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading || isFormIncomplete}
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isLoading ? (
                    'Đang xử lý...'
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5 mr-2" />
                      Tạo Thumbnail
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Result Panel */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 flex flex-col justify-center items-center min-h-[400px] lg:min-h-full">
            {isLoading && <LoadingSpinner />}
            {error && <p className="text-red-400 text-center">{error}</p>}
            {!isLoading && !error && generatedImage && (
              <div className="w-full text-center">
                <h2 className="text-xl font-bold mb-4 text-gray-200">Kết quả của bạn</h2>
                <img
                  src={`data:image/jpeg;base64,${generatedImage}`}
                  alt="Generated Thumbnail"
                  className="max-w-full mx-auto rounded-lg shadow-lg"
                />
                <a
                  href={`data:image/jpeg;base64,${generatedImage}`}
                  download="thumbnail_khanhtoan.jpg"
                  className="mt-6 inline-flex items-center justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-900 transition-all"
                >
                  <DownloadIcon className="w-5 h-5 mr-2" />
                  Tải xuống
                </a>
              </div>
            )}
            {!isLoading && !error && !generatedImage && (
              <div className="text-center text-gray-500">
                <SparklesIcon className="w-16 h-16 mx-auto mb-4" />
                <p className="text-lg">Kết quả sẽ hiển thị ở đây</p>
                <p className="text-sm">Hoàn thành các bước bên trái để bắt đầu</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
   