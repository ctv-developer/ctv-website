"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart2, Coins, CircleDollarSign } from "lucide-react"; // Thêm icon Vàng và Đô la

// 1. Component con: Thêm prop 'url' để nhận link đích
function SingleChart({ symbol, title }: { symbol: string, title: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentContainer = container.current;
    
    if (currentContainer) {
      // Dọn dẹp nội dung cũ tránh lỗi render đúp
      currentContainer.innerHTML = '<div class="tradingview-widget-container__widget" style="width:100%; height:100%;"></div>';
      
      const script = document.createElement("script");
      script.src = "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js";
      script.type = "text/javascript";
      script.async = true;
      
      script.innerHTML = JSON.stringify({
        "symbols": [
          [title, symbol] 
        ],
        "chartOnly": false,
        "width": "100%",
        "height": 400, // BẮT BUỘC: Ép cứng 400px để chống lỗi đè chữ
        "locale": "vi_VN",
        "colorTheme": "light",
        "autosize": false,
        "showVolume": false,
        "showMA": false,
        "hideDateRanges": false,
        "hideMarketStatus": false,
        "hideSymbolLogo": false,
        "scalePosition": "right",
        "scaleMode": "Normal",
        "fontFamily": "-apple-system, BlinkMacSystemFont, Trebuchet MS, Roboto, Ubuntu, sans-serif",
        "fontSize": "11",
        "noTimeScale": false,
        "valuesTracking": "1",
        "changeMode": "price-and-percent",
        "chartType": "area",
        "maLineColor": "#2962FF",
        "maLineWidth": 1,
        "maLength": 9,
        "lineWidth": 2,
        "lineType": 0,
        "dateRanges": [
          "1d|1",
          "1m|30",
          "3m|60",
          "12m|1D",
          "60m|1W",
          "all|1M"
        ]
      });
      currentContainer.appendChild(script);
    }
  }, [symbol, title]); 

  return (
    // BẮT BUỘC: Cấp style height 400px để Widget không bị bóp nghẹt
    <div className="tradingview-widget-container w-full" style={{ height: '400px' }} ref={container}>
    </div>
  );
}

export function OilChart() {
  // 👉 ĐÃ SỬA: State quản lý tab nào đang mở (null là đóng hết)
  const [activeTab, setActiveTab] = useState<'oil' | 'other' | null>(null);

  // Hàm chuyển tab
  const toggleTab = (tab: 'oil' | 'other') => {
    if (activeTab === tab) {
      setActiveTab(null); // Bấm lại tab đang mở thì đóng lại
    } else {
      setActiveTab(tab); // Chuyển sang tab mới
    }
  };

  return (
    <div className="w-full">
      
      {/* 👉 NAVBAR: 2 Nút dạng Tab */}
      <div className="grid grid-cols-2 gap-2 md:gap-4 mb-4">
        {/* Nút Xem Giá Dầu */}
        <button 
          onClick={() => toggleTab('oil')}
          className={`w-full flex items-center justify-center gap-2 p-3 md:p-4 rounded-xl border transition-all duration-300 font-bold text-xs md:text-sm ${
            activeTab === 'oil' 
              ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm ring-2 ring-blue-100" 
              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:shadow-sm"
          }`}
        >
          <BarChart2 className={`w-4 h-4 md:w-5 md:h-5 ${activeTab === 'oil' ? "text-blue-600" : "text-gray-500"}`} />
          <span>Giá Dầu (WTI & Brent)</span>
        </button>

        {/* Nút Xem Giá Khác */}
        <button 
          onClick={() => toggleTab('other')}
          className={`w-full flex items-center justify-center gap-2 p-3 md:p-4 rounded-xl border transition-all duration-300 font-bold text-xs md:text-sm ${
            activeTab === 'other' 
              ? "bg-amber-50 border-amber-200 text-amber-700 shadow-sm ring-2 ring-amber-100" 
              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:shadow-sm"
          }`}
        >
          <Coins className={`w-4 h-4 md:w-5 md:h-5 ${activeTab === 'other' ? "text-amber-600" : "text-gray-500"}`} />
          <span>Giá Khác (Vàng & USD)</span>
        </button>
      </div>

      {/* ======================================= */}
      {/* VÙNG CHỨA BIỂU ĐỒ: GIÁ DẦU */}
      {/* ======================================= */}
      {activeTab === 'oil' && (
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            
            {/* Khung Biểu đồ WTI */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group overflow-hidden hover:shadow-md transition-shadow">
                <a 
                  href="https://vn.tradingview.com/symbols/TVC-USOIL/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="absolute inset-0 z-10 cursor-pointer"
                  title="Xem chi tiết Dầu WTI trên TradingView"
                ></a>
                
                <h3 className="text-center font-bold text-gray-800 mb-4 group-hover:text-blue-600 transition-colors flex items-center justify-center gap-2"><BarChart2 className="w-5 h-5 text-blue-600"/> Dầu WTI (Mỹ)</h3>
                <div className="pointer-events-none">
                  <SingleChart title="CFDs Dầu thô WTI" symbol="TVC:USOIL|1D" />
                </div>
            </div>

            {/* Khung Biểu đồ Brent */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group overflow-hidden hover:shadow-md transition-shadow">
                <a 
                  href="https://vn.tradingview.com/symbols/TVC-UKOIL/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="absolute inset-0 z-10 cursor-pointer"
                  title="Xem chi tiết Dầu Brent trên TradingView"
                ></a>

                <h3 className="text-center font-bold text-gray-800 mb-4 group-hover:text-blue-600 transition-colors flex items-center justify-center gap-2"><BarChart2 className="w-5 h-5 text-blue-600"/> Dầu Brent (Châu Âu)</h3>
                <div className="pointer-events-none">
                  <SingleChart title="CFDs Dầu thô Brent" symbol="TVC:UKOIL|1D" />
                </div>
            </div>

          </div>

          <div className="text-center text-xs text-gray-400 mt-4 pt-4 border-t border-gray-50">
             Dữ liệu cung cấp bởi <a href="https://vn.tradingview.com/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline z-20 relative">TradingView</a>
          </div>
        </div>
      )}


      {/* ======================================= */}
      {/* VÙNG CHỨA BIỂU ĐỒ: GIÁ KHÁC (VÀNG & ĐÔ) */}
      {/* ======================================= */}
      {activeTab === 'other' && (
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            
            {/* Khung Biểu đồ VÀNG */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group overflow-hidden hover:shadow-md transition-shadow">
                <a 
                  href="https://vn.tradingview.com/symbols/OANDA-XAUUSD/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="absolute inset-0 z-10 cursor-pointer"
                  title="Xem chi tiết Giá Vàng trên TradingView"
                ></a>
                
                <h3 className="text-center font-bold text-gray-800 mb-4 group-hover:text-amber-500 transition-colors flex items-center justify-center gap-2"><Coins className="w-5 h-5 text-amber-500"/> Giá Vàng Thế Giới (XAU/USD)</h3>
                <div className="pointer-events-none">
                  {/* Dùng mã OANDA:XAUUSD cho Vàng Thế Giới */}
                  <SingleChart title="Vàng / Đô la Mỹ" symbol="OANDA:XAUUSD|1D" />
                </div>
            </div>

            {/* Khung Biểu đồ USD */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group overflow-hidden hover:shadow-md transition-shadow">
                <a 
                  href="https://vn.tradingview.com/symbols/FX_IDC-USDVND/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="absolute inset-0 z-10 cursor-pointer"
                  title="Xem chi tiết Tỷ Giá USD trên TradingView"
                ></a>

                <h3 className="text-center font-bold text-gray-800 mb-4 group-hover:text-emerald-600 transition-colors flex items-center justify-center gap-2"><CircleDollarSign className="w-5 h-5 text-emerald-600"/> Tỷ giá USD / VNĐ</h3>
                <div className="pointer-events-none">
                  {/* Dùng mã FX_IDC:USDVND cho Tỷ giá Việt Nam Đồng */}
                  <SingleChart title="Đô la Mỹ / Việt Nam Đồng" symbol="FX_IDC:USDVND|1D" />
                </div>
            </div>

          </div>

          <div className="text-center text-xs text-gray-400 mt-4 pt-4 border-t border-gray-50">
             Dữ liệu cung cấp bởi <a href="https://vn.tradingview.com/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline z-20 relative">TradingView</a>
          </div>
        </div>
      )}

    </div>
  );
}