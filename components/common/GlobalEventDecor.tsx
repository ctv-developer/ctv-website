"use client";

import { useEventConfig } from "@/hooks/use-event-config";

export default function GlobalEventDecor() {
  const { config, loading } = useEventConfig();

  // Nếu đang tải, chưa có dữ liệu, hoặc Admin đang TẮT sự kiện -> Trả về rỗng (Không hiện gì cả)
  if (loading || !config || !config.isActive) return null;

  return (
    <>
      {/* 1. ẢNH NỀN CHÌM (Nằm tít dưới cùng z-[-1]) */}
      {config.wallpaperUrl && (
        <img 
          src={config.wallpaperUrl} 
          alt="Event Wallpaper" 
          // pointer-events-none: Xuyên thấu click
          // opacity-20: Làm mờ 20% để không chói mắt khó đọc chữ
          className="fixed inset-0 w-full h-full object-cover z-[-1] opacity-20 pointer-events-none"
        />
      )}

      {/* 2. CỤM TRANG TRÍ NỔI (Nằm trên cùng z-[9999] nhưng vẫn xuyên thấu click) */}
      <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
        
        {/* Góc trái (Treo từ trên xuống) */}
        {config.leftDecorUrl && (
          <img 
            src={config.leftDecorUrl} 
            className="absolute top-0 left-0 w-24 md:w-32 lg:w-48 h-auto drop-shadow-xl" 
            alt="Left Decor" 
          />
        )}
        
        {/* Góc phải (Treo từ trên xuống) */}
        {config.rightDecorUrl && (
          <img 
            src={config.rightDecorUrl} 
            className="absolute top-0 right-0 w-24 md:w-32 lg:w-48 h-auto drop-shadow-xl" 
            alt="Right Decor" 
          />
        )}
        
        {/* Chân trang (Mọc từ dưới lên) */}
        {config.bottomDecorUrl && (
          <img 
            src={config.bottomDecorUrl} 
            className="absolute bottom-0 left-0 w-full h-16 md:h-24 lg:h-32 object-cover drop-shadow-2xl" 
            alt="Bottom Decor" 
          />
        )}
        
      </div>
    </>
  );
}