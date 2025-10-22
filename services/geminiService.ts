
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface GenerateThumbnailParams {
  personalImage: { base64: string; mimeType: string };
  referenceImage: { base64: string; mimeType: string };
  title: string;
  format: string;
  customPrompt: string;
}

export const generateThumbnail = async ({
  personalImage,
  referenceImage,
  title,
  format,
  customPrompt,
}: GenerateThumbnailParams): Promise<string> => {
  const model = 'gemini-2.5-flash-image';

  const textPrompt = `
    Nhiệm vụ: Tạo một ảnh thumbnail hấp dẫn cho YouTube hoặc Reels.
    
    1.  **Phong cách:** Dựa theo phong cách, màu sắc, và bố cục của "Ảnh Mẫu Thumbnail".
    2.  **Nhân vật chính:** Tách nền và sử dụng người trong "Ảnh Cá Nhân" làm nhân vật chính. Đặt họ ở vị trí nổi bật, tương tự như nhân vật trong ảnh mẫu.
    3.  **Tiêu đề:** Thêm văn bản tiêu đề sau vào thumbnail: "${title}". Sử dụng font chữ lớn, dễ đọc, và có hiệu ứng nổi bật (viền, bóng đổ) giống như trong ảnh mẫu.
    4.  **Định dạng:** Tạo ảnh với tỷ lệ ${format}.
    5.  **Bối cảnh/Nền:** Tạo một bối cảnh/nền phù hợp với tiêu đề và phong cách của ảnh mẫu.
    6.  **Yêu cầu thêm:** ${customPrompt || 'Không có.'}
    
    **QUAN TRỌNG:** Kết quả cuối cùng chỉ được là một file ảnh duy nhất. Không bao gồm bất kỳ văn bản giải thích nào.
  `;

  const personalImagePart = {
    inlineData: {
      data: personalImage.base64,
      mimeType: personalImage.mimeType,
    },
  };

  const referenceImagePart = {
    inlineData: {
      data: referenceImage.base64,
      mimeType: referenceImage.mimeType,
    },
  };

  const textPart = { text: textPrompt };

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [textPart, personalImagePart, referenceImagePart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    // Find the image part in the response
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
        return part.inlineData.data;
      }
    }

    throw new Error("Không tìm thấy hình ảnh nào trong phản hồi từ AI.");

  } catch (error) {
    console.error("Lỗi khi tạo thumbnail:", error);
    throw new Error("Đã xảy ra lỗi khi giao tiếp với AI. Vui lòng thử lại.");
  }
};
   