// src/services/fuel.service.ts

const API_URL = process.env.NEXT_PUBLIC_API_URL; // Base URL

// 1. Type cho Giá hiện tại (Cards)
export type FuelPrice = {
  id: string;
  name: string;
  unit: string;
  priceArea1: number;
  changeArea1: number;
  priceArea2: number;
  changeArea2: number;
  updatedAt: string;
};

export type PriceHistory = {
  date: string; // VD: "2024-02-20T00:00:00.000Z"
  price: number; // Giá trị để vẽ biểu đồ (thường lấy RON 95-III Vùng 1)
};

// Lấy bảng giá (ĐÃ SỬA: Thêm tham số date tùy chọn)
export const getFuelPrices = async (date?: string): Promise<FuelPrice[]> => {
  // Nếu có truyền ngày vào -> Nối thêm ?date=... vào đuôi URL
  const url = date 
    ? `${API_URL}/public/prices?date=${date}` 
    : `${API_URL}/public/prices`;

  const res = await fetch(url, { 
    cache: "no-store", // Quan trọng: Để Next.js luôn tải data mới khi người dùng đổi ngày
    headers: {
      "ngrok-skip-browser-warning": "true", // Bypass ngrok
      "Content-Type": "application/json"
    }
  });
  
  if (!res.ok) throw new Error("Lỗi API Prices");
  
  return res.json();
};
// ... (các phần cũ giữ nguyên)

// ĐÃ THÊM: Hàm lấy danh sách các ngày có cập nhật giá (VD: ["2026-03-11", "2026-03-04", ...])
export const getAvailableDates = async (): Promise<string[]> => {
  try {
    const res = await fetch(`${API_URL}/public/prices/dates`, { 
      cache: "no-store",
      headers: { "ngrok-skip-browser-warning": "true" }
    });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("Lỗi lấy danh sách ngày:", error);
    return [];
  }
};