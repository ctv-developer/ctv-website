import { useState } from "react";
import { toast } from "sonner";
import imageCompression from "browser-image-compression";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export const useCloudinaryUpload = () => {
  const [isUploading, setIsUploading] = useState(false);

  const uploadImage = async (file: File): Promise<string | null> => {
    setIsUploading(true);
    const loadingToastId = toast.loading("Đang xử lý, nén và tải ảnh lên..."); // Bật thông báo xoay vòng

    try {
      // 👉 1. CẤU HÌNH NÉN & CONVERT SANG WEBP
      const options = {
        maxSizeMB: 0.3,         // Ép dung lượng tối đa xuống ~300KB
        maxWidthOrHeight: 1600, // Chiều ngang/dọc tối đa 1600px
        useWebWorker: true,     // Dùng WebWorker để web không bị đơ
        fileType: "image/webp"  // 👉 ÉP BUỘC CHUYỂN ĐỔI SANG WEBP
      };

      // Thực hiện nén và convert
      const compressedFile = await imageCompression(file, options);
      
      // 👉 2. TẠO TÊN FILE MỚI CÓ ĐUÔI .webp (Để Backend lưu đúng định dạng)
      // Cắt bỏ đuôi cũ (ví dụ .jpg, .png) và gắn .webp vào
      const fileNameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      const webpFileName = `${fileNameWithoutExt}.webp`;

      // Gói file ĐÃ NÉN vào FormData
      const formData = new FormData();
      formData.append("file", compressedFile, webpFileName);

      // Bắn thẳng về Backend PC phụ của sếp
      const res = await fetch(`${API_URL}/public/upload`, {
        method: "POST",
        headers: {
           // Lưu ý: Tuyệt đối KHÔNG set "Content-Type": "multipart/form-data" ở đây
           "ngrok-skip-browser-warning": "true",
           // "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Lỗi tải ảnh lên máy chủ");
      }

      const data = await res.json();
      
      toast.success("Tải ảnh thành công!", { id: loadingToastId });

      // Backend trả về secure_url
      return data.secure_url; 

    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Không thể tải ảnh lên máy chủ cục bộ", { id: loadingToastId });
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadImage, isUploading };
};