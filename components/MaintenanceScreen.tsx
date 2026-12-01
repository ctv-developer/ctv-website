// components/MaintenanceScreen.tsx
import { Settings, RefreshCcw } from "lucide-react";

export default function MaintenanceScreen({ isBackendDown = false }: { isBackendDown?: boolean }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl max-w-lg w-full border border-slate-100 relative overflow-hidden">
        {/* Hiệu ứng trang trí đường viền trên cùng */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-red-500"></div>
        
        <div className="flex justify-center mb-8">
          <div className="relative">
            {/* Hiệu ứng tỏa sáng/nhịp đập phía sau logo */}
            <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-60"></div>
            
            {/* Vòng tròn chứa Logo/Icon */}
            <div className="relative bg-white p-4 rounded-full border-4 border-blue-50 shadow-sm flex items-center justify-center min-w-[90px] min-h-[90px]">
              {isBackendDown ? (
                <img 
                  src="/logo-17.png" 
                  alt="CTV Logo" 
                  className="w-16 h-16 object-contain" 
                />
              ) : (
                <Settings className="w-14 h-14 text-blue-600 animate-spin-slow" style={{ animationDuration: '3s' }} />
              )}
            </div>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-4">
          {isBackendDown ? "Hệ thống đang bảo trì" : "Website đang bảo trì"}
        </h1>
        
        <p className="text-slate-600 mb-8 leading-relaxed">
          {isBackendDown 
            ? "Hệ thống đang được bảo trì. Vui lòng quay lại sau ít phút!" 
            : "Chúng tôi đang tiến hành nâng cấp hệ thống để mang lại trải nghiệm tốt hơn. Vui lòng quay lại sau ít phút!"}
        </p>

        <button 
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full transition-all hover:shadow-lg active:scale-95"
        >
          <RefreshCcw className="w-4 h-4" /> Thử lại ngay
        </button>
      </div>

      {/* Đã sửa text-blue-200 thành text-slate-500 và thêm mt-8 để giãn cách */}
      <div className="mt-8 max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-center items-center gap-4 text-xs md:text-sm text-slate-500 text-center">
        <p className="font-medium tracking-wide">CTV © {new Date().getFullYear()}</p>
      </div>
     
    </div>
  );
}