"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner"; // Hoặc cái thư viện toast sếp đang xài

export default function ShareButton({ title }: { title: string }) {
  const handleShare = async () => {
    // Nếu duyệt trên điện thoại, tự động gọi bảng Share gốc của Android/iOS
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: 'Đọc bài viết này trên CTV!',
          url: window.location.href,
        });
      } catch (err) {
        console.log("Hủy chia sẻ");
      }
    } else {
      // Nếu dùng máy tính, tự động copy link
      navigator.clipboard.writeText(window.location.href);
      toast.success("Đã copy đường dẫn bài viết!");
    }
  };

  return (
    <button 
        onClick={handleShare}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 rounded-full text-gray-600 transition-colors text-sm font-bold shadow-sm"
    >
        <Share2 size={16} /> Chia sẻ bài viết này
    </button>
  );
}