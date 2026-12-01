"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, Calendar, ImageIcon, Sparkles, LayoutTemplate, MonitorSmartphone } from "lucide-react";
import { toast } from "sonner";
import { useEventConfig, EventConfig } from "@/hooks/use-event-config";
import ImageInput from "@/components/common/ImageUpload";

export default function AdminEventSettings() {
  const { config, loading: hookLoading, saveConfig } = useEventConfig();
  
  const [formData, setFormData] = useState<EventConfig>({
    isActive: false,
    name: "",
    startDate: "",
    endDate: "",
    wallpaperUrl: "",
    leftDecorUrl: "",
    rightDecorUrl: "",
    bottomDecorUrl: ""
  });

  useEffect(() => {
    if (config) {
        setFormData({
            id: config.id,
            isActive: config.isActive ?? false,
            name: config.name ?? "",
            startDate: config.startDate ?? "",
            endDate: config.endDate ?? "",
            wallpaperUrl: config.wallpaperUrl ?? "",
            leftDecorUrl: config.leftDecorUrl ?? "",
            rightDecorUrl: config.rightDecorUrl ?? "",
            bottomDecorUrl: config.bottomDecorUrl ?? "",
        });
    }
  }, [config]);

  const handleSave = async () => {
      await saveConfig(formData);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
              <Sparkles className="text-amber-500 w-8 h-8" /> 
              Cài đặt Giao diện Sự kiện
            </h1>
            <p className="text-slate-500 mt-2">Thiết lập hiệu ứng, ảnh nền và vật trang trí cho các dịp Lễ, Tết.</p>
          </div>
          <button 
            onClick={handleSave} 
            disabled={hookLoading}
            className="bg-[#1352a1] hover:bg-blue-800 text-white font-bold py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 shadow-md hover:shadow-lg active:scale-95 w-full md:w-auto"
          >
            {hookLoading ? <Loader2 className="animate-spin w-5 h-5"/> : <Save className="w-5 h-5"/>}
            Lưu thay đổi
          </button>
        </div>

        {/* MAIN LAYOUT (CHIA 2 CỘT TRÊN DESKTOP) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* CỘT TRÁI: FORM NHẬP LIỆU */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. THÔNG TIN CHUNG */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200/60">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-6">
                <h2 className="text-xl font-bold text-slate-800">1. Thông tin cơ bản</h2>
                
                {/* TOGGLE KÍCH HOẠT */}
                <label className="relative inline-flex items-center cursor-pointer group">
                  <span className="mr-3 text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                    {formData.isActive ? "Đang bật" : "Đã tắt"}
                  </span>
                  <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={formData.isActive ?? false} 
                      onChange={e => setFormData({...formData, isActive: e.target.checked})}
                  />
                  <div className="w-12 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[26px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              <div className="space-y-5">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Tên sự kiện</label>
                    <input 
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#1352a1]/20 focus:border-[#1352a1] transition-all" 
                        placeholder="VD: Chúc mừng năm mới 2026, Trung Thu..."
                        value={formData.name ?? ""} 
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-400"/> Ngày bắt đầu
                        </label>
                        <input type="date" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#1352a1]/20 focus:border-[#1352a1] transition-all text-slate-700" value={formData.startDate ?? ""} onChange={e => setFormData({...formData, startDate: e.target.value})}/>
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-400"/> Ngày kết thúc
                        </label>
                        <input type="date" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#1352a1]/20 focus:border-[#1352a1] transition-all text-slate-700" value={formData.endDate ?? ""} onChange={e => setFormData({...formData, endDate: e.target.value})}/>
                    </div>
                </div>
              </div>
            </div>

            {/* 2. TÀI NGUYÊN HÌNH ẢNH */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200/60">
              <h2 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-5 mb-6 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#1352a1]"/> Tài nguyên hình ảnh
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  {/* WALLPAPER */}
                  <ImageInput 
                      label="Ảnh nền chìm (Wallpaper)" 
                      value={formData.wallpaperUrl ?? ""}
                      onChange={(val) => setFormData(prev => ({...prev, wallpaperUrl: val}))}
                  />
                  {/* BOTTOM DECOR */}
                  <ImageInput 
                      label="Chân trang (Bottom Decor)" 
                      value={formData.bottomDecorUrl ?? ""}
                      onChange={(val) => setFormData(prev => ({...prev, bottomDecorUrl: val}))}
                  />
                  {/* LEFT DECOR */}
                  <ImageInput 
                      label="Góc Trái (Left Decor)" 
                      value={formData.leftDecorUrl ?? ""}
                      onChange={(val) => setFormData(prev => ({...prev, leftDecorUrl: val}))}
                  />
                  {/* RIGHT DECOR */}
                  <ImageInput 
                      label="Góc Phải (Right Decor)" 
                      value={formData.rightDecorUrl ?? ""}
                      onChange={(val) => setFormData(prev => ({...prev, rightDecorUrl: val}))}
                  />
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: BẢN XEM TRƯỚC BỐ CỤC (MINI PREVIEW) */}
          <div className="lg:col-span-4">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 sticky top-6">
                <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <MonitorSmartphone className="w-5 h-5 text-slate-500"/> Bản xem trước bố cục
                </h2>
                <p className="text-xs text-slate-500 mb-6">Mô phỏng vị trí các hình ảnh trang trí sẽ hiển thị ngoài giao diện thực tế.</p>
                
                {/* KHUNG MÔ PHỎNG WEBSITE */}
                <div className="w-full aspect-[4/3] bg-slate-100 rounded-xl border-4 border-slate-800 relative overflow-hidden shadow-inner flex flex-col">
                   {/* Hình nền (Wallpaper) */}
                   {formData.wallpaperUrl && (
                      <img src={formData.wallpaperUrl} className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-multiply" alt="Wallpaper Preview" />
                   )}
                   
                   {/* Thanh Header ảo */}
                   <div className="h-8 bg-white/80 backdrop-blur border-b flex items-center px-3 z-10">
                      <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-400"></div><div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div><div className="w-2.5 h-2.5 rounded-full bg-green-400"></div></div>
                      <div className="mx-auto w-1/2 h-3 bg-slate-200 rounded-full"></div>
                   </div>

                   {/* Nội dung ảo */}
                   <div className="flex-1 p-4 flex flex-col gap-3 z-10">
                      <div className="w-3/4 h-4 bg-slate-300 rounded-md"></div>
                      <div className="w-full h-2 bg-slate-200 rounded-sm"></div>
                      <div className="w-5/6 h-2 bg-slate-200 rounded-sm"></div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                         <div className="h-12 bg-white rounded border shadow-sm"></div>
                         <div className="h-12 bg-white rounded border shadow-sm"></div>
                      </div>
                   </div>

                   {/* GÓC TRÁI (Treo) */}
                   {formData.leftDecorUrl ? (
                      <img src={formData.leftDecorUrl} className="absolute top-8 left-0 w-16 h-auto z-20 drop-shadow-md animate-pulse" alt="Left" />
                   ) : (
                      <div className="absolute top-10 left-2 w-10 h-10 border-2 border-dashed border-blue-400/50 rounded bg-blue-100/30 flex items-center justify-center text-[10px] font-bold text-blue-500 z-20">Trái</div>
                   )}

                   {/* GÓC PHẢI (Treo) */}
                   {formData.rightDecorUrl ? (
                      <img src={formData.rightDecorUrl} className="absolute top-8 right-0 w-16 h-auto z-20 drop-shadow-md animate-pulse" alt="Right" />
                   ) : (
                      <div className="absolute top-10 right-2 w-10 h-10 border-2 border-dashed border-blue-400/50 rounded bg-blue-100/30 flex items-center justify-center text-[10px] font-bold text-blue-500 z-20">Phải</div>
                   )}

                   {/* CHÂN TRANG */}
                   {formData.bottomDecorUrl ? (
                      <img src={formData.bottomDecorUrl} className="absolute bottom-0 left-0 w-full h-12 object-cover z-20 drop-shadow-md" alt="Bottom" />
                   ) : (
                      <div className="absolute bottom-0 left-0 w-full h-8 border-t-2 border-dashed border-emerald-400/50 bg-emerald-100/30 flex items-center justify-center text-[10px] font-bold text-emerald-600 z-20">Ảnh chân trang</div>
                   )}
                </div>

             </div>
          </div>

        </div>
      </div>
    </div>
  );
}