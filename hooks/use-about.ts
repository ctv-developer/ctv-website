// src/hooks/use-about.ts

// 1. SỬ DỤNG BIẾN MÔI TRƯỜNG
// Giả sử NEXT_PUBLIC_API_URL của bạn đang là: https://...trycloudflare.com/api
const BASE_URL = process.env.NEXT_PUBLIC_API_URL; 
const PUBLIC_API_URL = `${BASE_URL}/public`; 
const ADMIN_API_URL = `${BASE_URL}/admin`;

// 2. HÀM LẤY TOKEN
const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token"); 
  }
  return null;
};

// --- INTERFACES CHUẨN 100% VỚI SPRING BOOT ---
export interface AboutUsData {
  id?: string;
  mainTitle: string;
  aboutSubtitle: string;
  aboutTitle: string;
  introText: string;
  mainImg: string;
  youtubeLink: string;
  bannerImg: string;
  expYears: string;
  storesCount: string;
  partnersCount: string;
  visionText: string;
  missionText: string;
  ambitionText: string;
  orgDepartments: string[];
  orgChartType: "list" | "image";
  orgChartImg: string;
}

export interface BoardMember {
  id?: string; // Dùng khi tạo mới (chưa có ID)
  name: string;
  position: string;
  image: string;
  bio: string;
}

// Dữ liệu rỗng mặc định để tránh lỗi văng web
export const DEFAULT_ABOUT_DATA: AboutUsData = {
  mainTitle: "Đang tải...",
  aboutSubtitle: "",
  aboutTitle: "",
  introText: "",
  mainImg: "",
  youtubeLink: "",
  bannerImg: "",
  expYears: "0",
  storesCount: "0",
  partnersCount: "0",
  visionText: "",
  missionText: "",
  ambitionText: "",
  orgDepartments: [],
  orgChartType: "image",
  orgChartImg: ""
};

// ==========================================
// CÁC HÀM XỬ LÝ API CHO TRANG GIỚI THIỆU (ABOUT US)
// ==========================================

export const getAboutUsInfo = async (): Promise<AboutUsData> => {
  try {
    const res = await fetch(`${PUBLIC_API_URL}/about`, { 
      cache: "no-store",
      headers: {
        "ngrok-skip-browser-warning": "true", // BẮT BUỘC CHO NGROK/CLOUDFLARE
        "Content-Type": "application/json"
      }
    });
    if (!res.ok) throw new Error("API lỗi");
    return await res.json();
  } catch (error) {
    console.error("Lỗi fetch About Us:", error);
    return DEFAULT_ABOUT_DATA; 
  }
};

export const updateAboutUsInfo = async (data: AboutUsData) => {
  const token = getAuthToken();
  const res = await fetch(`${ADMIN_API_URL}/about`, {
    method: "POST", // API Java của bạn đang dùng @PostMapping
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true" 
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Cập nhật About Us thất bại");
  return await res.json();
};

// ==========================================
// CÁC HÀM XỬ LÝ API CHO BAN LÃNH ĐẠO (BOARD MEMBERS)
// ==========================================

export const getBoardMembers = async (): Promise<BoardMember[]> => {
  try {
    const res = await fetch(`${PUBLIC_API_URL}/board-members`, { 
      cache: "no-store",
      headers: {
        "ngrok-skip-browser-warning": "true",
        "Content-Type": "application/json"
      }
    });
    if (!res.ok) throw new Error("API lỗi");
    return await res.json();
  } catch (error) {
    console.error("Lỗi fetch Board Members:", error);
    return [];
  }
};

export const saveBoardMember = async (member: BoardMember) => {
  const token = getAuthToken();
  // Nếu member có ID -> Gọi PUT (Cập nhật). Nếu không có ID -> Gọi POST (Tạo mới)
  const isEditing = !!member.id;
  const url = isEditing ? `${ADMIN_API_URL}/board-members/${member.id}` : `${ADMIN_API_URL}/board-members`;

  const res = await fetch(url, {
    method: isEditing ? "PUT" : "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    },
    body: JSON.stringify(member),
  });
  
  if (!res.ok) throw new Error("Lưu thành viên thất bại");
  return await res.json();
};

export const deleteBoardMember = async (id: string) => {
  const token = getAuthToken();
  const res = await fetch(`${ADMIN_API_URL}/board-members/${id}`, { 
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    }
  });
  if (!res.ok) throw new Error("Xóa thành viên thất bại");
  return true;
};