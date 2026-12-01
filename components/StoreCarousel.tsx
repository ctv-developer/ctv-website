"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Location } from "@/hooks/use-locations";
import LocationCard from "@/components/LocationCard";

export default function StoreCarousel({ locations }: { locations: Location[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  // Cập nhật trạng thái bật/tắt của 2 mũi tên
  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);

    // Theo dõi khi ảnh/card load xong làm đổi kích thước
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);

    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
      ro.disconnect();
    };
  }, [locations, updateArrows]);

  const scroll = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (!locations || locations.length === 0) {
    return (
      <div className="text-center text-slate-500 italic py-10 bg-white rounded-xl border border-dashed border-slate-200">
        Đang cập nhật danh sách địa điểm...
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Mũi tên trái - chỉ hiện trên desktop (md trở lên) */}
      <button
        type="button"
        onClick={() => scroll(-1)}
        disabled={!canLeft}
        aria-label="Trượt sang trái"
        className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 items-center justify-center rounded-full bg-white shadow-lg border border-slate-200 text-slate-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition disabled:opacity-0 disabled:pointer-events-none"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      {/* Mũi tên phải */}
      <button
        type="button"
        onClick={() => scroll(1)}
        disabled={!canRight}
        aria-label="Trượt sang phải"
        className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 items-center justify-center rounded-full bg-white shadow-lg border border-slate-200 text-slate-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition disabled:opacity-0 disabled:pointer-events-none"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Sử dụng snap-x để vuốt ngang mượt mà trên điện thoại */}
      <div
        ref={scrollRef}
        className="flex overflow-x-auto gap-6 pb-8 pt-4 px-2 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="w-[85vw] sm:w-[320px] lg:w-[350px] snap-center shrink-0"
          >
            <LocationCard loc={loc} />
          </div>
        ))}
      </div>
    </div>
  );
}