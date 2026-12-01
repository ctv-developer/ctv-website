"use client";

import { useEffect, useRef } from "react";

interface OilTickerProps {
  symbol: string;
}

export default function OilTicker({ symbol }: OilTickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Chỉ load script nếu chưa có
    if (containerRef.current && !containerRef.current.querySelector("script")) {
      const script = document.createElement("script");
      script.src = "https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js";
      script.type = "text/javascript";
      script.async = true;
      script.innerHTML = JSON.stringify({
        "symbol": symbol,
        "width": "100%",
        "colorTheme": "light",
        "isTransparent": true, // Nền trong suốt để hòa vào thiết kế
        "locale": "vi_VN"
        // Mặc định widget này khi click sẽ mở ra trang TradingView (Trang gốc)
      });
      containerRef.current.appendChild(script);
    }
  }, [symbol]);

  return (
    <div 
      className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
      ref={containerRef}
    >
      {/* Widget sẽ tự render vào đây */}
    </div>
  );
}