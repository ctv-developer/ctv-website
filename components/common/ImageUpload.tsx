"use client";

import { UploadCloud, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload"; // 👉 Import Hook của bạn
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

interface ImageUploadProps {
  label: string;
  value: string; // value bây giờ sẽ là URL (https://...)
  onChange: (url: string) => void;
}

export default function ImageUpload({ label, value, onChange }: ImageUploadProps) {
  // 👉 Khởi tạo Hook
  const { uploadImage, isUploading } = useCloudinaryUpload();

  const handleFileSelected = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("File không phải định dạng ảnh");
      return;
    }

    // 👉 Đẩy thẳng file vào Hook để nó nén và tự gọi API
    const secureUrl = await uploadImage(file);
    
    // Nếu upload thành công, trả URL ra ngoài cho Form
    if (secureUrl) {
      onChange(secureUrl);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>

      <ImageSourcePicker
        disabled={isUploading}
        onFileSelected={handleFileSelected}
        onLibrarySelected={onChange}
      >
        {(open) => (
          <div
            className="relative border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center bg-gray-50 hover:bg-blue-50 transition-colors h-40"
            onClick={open}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") open();
            }}
          >
            {value ? (
              <div className="relative w-full h-full flex items-center justify-center cursor-pointer group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={value} alt="Preview" className="max-w-full max-h-full object-contain rounded-md" />

                {isUploading && (
                  <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-md">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                  </div>
                )}

                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    onChange("");
                  }}
                  className="absolute -top-3 -right-3 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-all z-10"
                  type="button"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center cursor-pointer w-full h-full justify-center">
                <UploadCloud className={`w-8 h-8 text-gray-400 mb-2 ${isUploading ? "animate-bounce text-blue-500" : ""}`} />
                <span className="text-sm text-gray-500">
                  {isUploading ? "Đang xử lý..." : "Bấm để chọn nguồn ảnh"}
                </span>
              </div>
            )}
          </div>
        )}
      </ImageSourcePicker>
    </div>
  );
}
