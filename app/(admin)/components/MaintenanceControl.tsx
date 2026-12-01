"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { AlertTriangle, Power } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function MaintenanceControl() {
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Lấy trạng thái Bảo trì hiện tại từ DB
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`${API_URL}/public/configs`, {
          headers: { "ngrok-skip-browser-warning": "true", "Cache-Control": "no-cache" }
        });
        if (res.ok) {
          const configs = await res.json();
          const mode = configs.find((c: any) => c.key === "maintenance_mode");
          setIsMaintenance(mode?.value === "true");
        }
      } catch (error) {
        console.error("Lỗi lấy cấu hình:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatus();
  }, []);

// 2. Hàm Bật/Tắt Bảo trì
const toggleMaintenance = async () => {
  const newValue = !isMaintenance ? "true" : "false";
  const confirmMsg = !isMaintenance 
    ? "CẢNH BÁO: Đóng website với tất cả khách hàng?" 
    : "XÁC NHẬN: Mở lại website cho mọi người truy cập?";
    
  if (!window.confirm(confirmMsg)) return;

  setIsLoading(true);
  const loadingToast = toast.loading("Đang cập nhật hệ thống...");

  // 👉 THÊM DÒNG NÀY ĐỂ LẤY TOKEN
  const token = localStorage.getItem("token");

  try {
    const res = await fetch(`${API_URL}/admin/configs/maintenance_mode`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        // 👉 Truyền token vào đây
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ value: newValue }) 
    });

    if (res.ok) {
      setIsMaintenance(!isMaintenance);
      toast.success(
        !isMaintenance
          ? "Đã BẬT bảo trì! Khách hàng không thể vào web."
          : "Đã TẮT bảo trì! Website hoạt động bình thường.", 
        { id: loadingToast }
      );
    } else {
      toast.error("Không thể cập nhật cấu hình", { id: loadingToast });
    }
  } catch (error) {
    toast.error("Lỗi kết nối máy chủ", { id: loadingToast });
  } finally {
    setIsLoading(false);
  }
};

  if (isLoading) return <div className="p-6 bg-white rounded-2xl animate-pulse h-32"></div>;

  return (
    <div className={`p-6 rounded-2xl border-2 transition-colors duration-300 ${
      isMaintenance ? "bg-red-50 border-red-200" : "bg-white border-slate-100"
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-full ${isMaintenance ? "bg-red-100 text-red-600 animate-pulse" : "bg-slate-100 text-slate-500"}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`text-lg font-bold ${isMaintenance ? "text-red-700" : "text-slate-800"}`}>
              Chế độ Bảo trì Website
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              {isMaintenance 
                ? "Hệ thống đang KHÓA. Toàn bộ người dùng bên ngoài sẽ thấy trang bảo trì." 
                : "Hệ thống đang MỞ. Bật tính năng này khi cần nâng cấp Frontend hoặc sửa lỗi nghiêm trọng."}
            </p>
          </div>
        </div>

        {/* Nút Công Tắc (Toggle) */}
        <button
          onClick={toggleMaintenance}
          disabled={isLoading}
          className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            isMaintenance ? 'bg-red-600 focus:ring-red-600' : 'bg-slate-300 focus:ring-slate-400'
          }`}
        >
          <span
            className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
              isMaintenance ? 'translate-x-9' : 'translate-x-1'
            } shadow-sm`}
          />
        </button>
      </div>
    </div>
  );
}