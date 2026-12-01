"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Minus, Maximize2, Coins, CircleDollarSign, Droplet, Store } from "lucide-react";
import OilTicker from "./OilTicker";

// Khai báo kiểu dữ liệu giá từ API của sếp
type LocalPrice = {
  id: string;
  name: string;
  priceArea1: number;
  changeArea1: number;
  orderIndex: number;
};

export default function FloatingOilWidget() {
  const [isMinimized, setIsMinimized] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  
  // Tab mặc định
  const [activeTab, setActiveTab] = useState<'local' | 'oil' | 'other'>('oil');
  
  // State để lưu dữ liệu giá từ Database
  const [localPrices, setLocalPrices] = useState<LocalPrice[]>([]);
  const [isLoadingLocal, setIsLoadingLocal] = useState(false);

 

  if (!isVisible) return null;

  return (
    <div 
      className={`fixed z-40 transition-all duration-500 shadow-[0_8px_30px_rgb(0,0,0,0.15)] border bg-white
        bottom-4 left-4 
        rounded-xl overflow-hidden
        ${isMinimized ? "border-blue-200 w-[180px] sm:w-[220px]" : "border-blue-100 w-[300px]"}
      `}
    >
      
      {/* --- HEADER --- */}
      <div 
        className={`px-4 py-3 flex justify-between items-center cursor-pointer select-none transition-colors duration-300 ${
            isMinimized ? "bg-slate-800" : "bg-blue-900"
        }`}
        onClick={() => setIsMinimized(!isMinimized)} 
      >
        <div className="flex items-center gap-2">
            <TrendingUp className={`w-4 h-4 ${isMinimized ? "text-emerald-400" : "text-yellow-400"}`} />
            <span className="font-bold text-sm text-white truncate">
                {isMinimized ? "Thị Trường Live" : "Bảng Giá Hôm Nay"}
            </span>
        </div>

        <div className="flex items-center gap-2 text-white/80">
            <button className="hover:text-white transition-colors">
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minus className="w-4 h-4" />}
            </button>
        </div>
      </div>

      {/* --- BODY (Chứa 3 Tab) --- */}
      <div 
        className={`bg-white transition-all duration-500 ease-in-out overflow-hidden ${
            isMinimized ? "max-h-0 opacity-0" : "max-h-[500px] opacity-100"
        }`}
      >
        {/* 👉 3 TABS NHỎ GỌN TRÊN CÙNG */}
        <div className="flex border-b border-gray-200 bg-gray-50/50">
          
          <button
            onClick={() => setActiveTab('oil')}
            className={`flex-1 py-2 text-[11px] font-bold transition-all border-b-2 ${
              activeTab === 'oil' ? 'border-blue-600 text-blue-700 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            }`}
          >
            Dầu Thô
          </button>
          <button
            onClick={() => setActiveTab('other')}
            className={`flex-1 py-2 text-[11px] font-bold transition-all border-b-2 ${
              activeTab === 'other' ? 'border-blue-600 text-blue-700 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            }`}
          >
            Vàng/USD
          </button>
        </div>

        {/* 👉 ĐÃ SỬA: ÉP CỨNG CHIỀU CAO (h-[200px]) ĐỂ TRÁNH BỊ GIẬT KHI CHUYỂN TAB */}
        <div className="p-2 h-[350px] overflow-y-auto custom-scrollbar relative">
            
            {/* 👉 TAB 1: GIÁ CỦA TRẠM SẾP */}
           
            {/* --- TAB 2: GIÁ DẦU THẾ GIỚI --- */}
            <div className={`absolute w-full pr-4 transition-all duration-300 ease-in-out ${activeTab === 'oil' ? 'opacity-100 translate-x-0 z-10' : activeTab === 'local' ? 'opacity-0 translate-x-full z-0 pointer-events-none' : 'opacity-0 -translate-x-full z-0 pointer-events-none'}`}>
              <div className="space-y-1 pb-2">
                <div className="hover:bg-blue-50 transition-colors rounded-lg px-2 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] text-blue-600/80 font-bold mb-1 uppercase tracking-tighter">
                        <Droplet className="w-3 h-3" /> Dầu WTI (Mỹ)
                    </div>
                    <OilTicker symbol="TVC:USOIL" />
                </div>
                <div className="hover:bg-blue-50 transition-colors rounded-lg px-2 py-1.5 border-t border-gray-50 mt-1">
                    <div className="flex items-center gap-1 text-[10px] text-blue-600/80 font-bold mb-1 uppercase tracking-tighter">
                        <Droplet className="w-3 h-3" /> Dầu Brent (Âu)
                    </div>
                    <OilTicker symbol="TVC:UKOIL" />
                </div>
              </div>
            </div>

            {/* --- TAB 3: GIÁ VÀNG & USD --- */}
            <div className={`absolute w-full pr-4 transition-all duration-300 ease-in-out ${activeTab === 'other' ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-full z-0 pointer-events-none'}`}>
              <div className="space-y-1 pb-2">
                <div className="hover:bg-amber-50 transition-colors rounded-lg px-2 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] text-amber-600/80 font-bold mb-1 uppercase tracking-tighter">
                        <Coins className="w-3 h-3" /> Vàng Thế Giới (XAU/USD)
                    </div>
                    <OilTicker symbol="OANDA:XAUUSD" />
                </div>
                <div className="hover:bg-emerald-50 transition-colors rounded-lg px-2 py-1.5 border-t border-gray-50 mt-1">
                    <div className="flex items-center gap-1 text-[10px] text-emerald-600/80 font-bold mb-1 uppercase tracking-tighter">
                        <CircleDollarSign className="w-3 h-3" /> Tỷ Giá (USD/VNĐ)
                    </div>
                    <OilTicker symbol="FX_IDC:USDVND" />
                </div>
              </div>
            </div>

        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-2 text-center text-[10px] text-gray-400 border-t border-gray-100 font-medium">
            {activeTab === 'local' ? "Giá niêm yết tại cửa hàng" : "Dữ liệu trực tuyến từ TradingView"}
        </div>
      </div>
    </div>
  );
}