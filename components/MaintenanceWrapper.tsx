// components/MaintenanceWrapper.tsx
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import MaintenanceScreen from "./MaintenanceScreen";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function MaintenanceWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Trạng thái hệ thống
  const [isChecking, setIsChecking] = useState(true);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [isBackendDown, setIsBackendDown] = useState(false);

  // LUÔN LUÔN CHO PHÉP ADMIN ĐI QUA BẤT CHẤP LỖI HAY BẢO TRÌ
  const isAdminRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    // Nếu là trang Admin, không cần khóa, cứ cho chạy thẳng
    if (isAdminRoute) {
      setIsChecking(false);
      return;
    }

    const checkSystemStatus = async () => {
      try {
        // Cố gắng gọi thử 1 API siêu nhẹ (Ví dụ lấy configs)
        const res = await fetch(`${API_URL}/public/configs`, {
          // Timeout ngắn 5s để nếu Backend sập thì phát hiện ngay, không bắt user chờ
          signal: AbortSignal.timeout(5000), 
          headers: { "ngrok-skip-browser-warning": "true" }
        });

        if (!res.ok) {
           // Có phản hồi nhưng là lỗi 500
           setIsBackendDown(true);
           setIsMaintenance(true);
        } else {
           const configs = await res.json();
           // Kiểm tra xem Admin có bật nút "Bảo trì" không (tìm key 'maintenance_mode')
           const maintenanceSetting = configs.find((c: any) => c.key === "maintenance_mode");
           
           if (maintenanceSetting && maintenanceSetting.value === "true") {
             setIsMaintenance(true);
           }
        }
      } catch (error) {
        // Backend sập hẳn (ECONNREFUSED) hoặc Timeout
        setIsBackendDown(true);
        setIsMaintenance(true);
      } finally {
        setIsChecking(false);
      }
    };

    checkSystemStatus();
  }, [isAdminRoute]);

  // Nếu đang kiểm tra thì hiện màn hình trắng hoặc loader nhỏ (để tránh chớp nháy web)
  if (isChecking) {
      return <div className="min-h-screen bg-slate-50"></div>; 
  }

  // Nếu rơi vào trạng thái bảo trì (hoặc sập) và KHÔNG phải là trang admin
  if (isMaintenance && !isAdminRoute) {
    return <MaintenanceScreen isBackendDown={isBackendDown} />;
  }

  // Chạy web bình thường
  return <>{children}</>;
}