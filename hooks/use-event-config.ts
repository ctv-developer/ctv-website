import { useState, useEffect } from "react";
import { toast } from "sonner"; 

const API_URL = process.env.NEXT_PUBLIC_API_URL; // Lấy URL động từ Vercel/Local

export type EventConfig = {
  id?: string;
  isActive: boolean;
  name: string;
  startDate: string;
  endDate: string;
  wallpaperUrl: string;
  leftDecorUrl: string;
  rightDecorUrl: string;
  bottomDecorUrl: string;
};

export function useEventConfig() {
  const [config, setConfig] = useState<EventConfig | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. Fetch
 // Sửa lại đoạn Fetch
const fetchConfig = async () => {
  setLoading(true);
  try {
    const res = await fetch(`${API_URL}/public/event-config`, {
      headers: { "ngrok-skip-browser-warning": "true" }
    });
    if (!res.ok) throw new Error("Failed to fetch");
    const data = await res.json();
    
    // BỎ ĐIỀU KIỆN data.isActive Ở ĐÂY 👇
    if (data) {
      setConfig(data); 
    }
  } catch (err) {
    console.error("Lỗi lấy config sự kiện:", err);
  } finally {
    setLoading(false);
  }
};
  // 2. Save
  const saveConfig = async (newConfig: EventConfig) => {
    setLoading(true);
    const token = localStorage.getItem("token"); 

    try {
      const res = await fetch(`${API_URL}/admin/event-config`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(newConfig),
      });

      if (res.ok) {
        const savedData = await res.json();
        setConfig(savedData); 
        toast.success("Đã lưu cấu hình sự kiện thành công!");
        return true;
      } else {
        toast.error("Lỗi khi lưu cấu hình!");
        return false;
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi kết nối server!");
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  return { config, loading, fetchConfig, saveConfig };
}