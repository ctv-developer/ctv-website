"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  LayoutDashboard, Tags, Fuel, BookOpenText, LogOut, User, 
  Settings, PersonStanding, Store, PaintBucketIcon, Menu, X, Clock
} from "lucide-react"; 

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// --- HELPER: TÍNH THỜI GIAN CÒN LẠI CỦA JWT (MILISECONDS) ---
const getTokenTimeLeft = (token: string | null): number => {
  if (!token) return 0;
  try {
    const payloadBase64 = token.split('.')[1];
    const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64).split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    const payload = JSON.parse(jsonPayload);
    // payload.exp tính bằng giây, Date.now() tính bằng mili-giây
    return (payload.exp * 1000) - Date.now();
  } catch (error) {
    console.error("Lỗi decode token:", error);
    return 0; // Token sai định dạng -> Coi như hết hạn
  }
};

// HELPER: Format ngày giờ từ ISO String sang chuẩn VN (VD: 09:30 - 18/06/2026)
const formatDateTime = (isoString: string) => {
  if (!isoString || isoString === "Chưa có dữ liệu") return "Chưa có dữ liệu";
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit', minute: '2-digit',
    day: '2-digit', month: '2-digit', year: 'numeric'
  }).format(date);
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState(""); 
  const [lastLoginTime, setLastLoginTime] = useState<string>("Đang tải..."); // State lưu giờ DB
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 1. Khởi tạo & Đặt đồng hồ đếm ngược + Fetch Last Login
  useEffect(() => {
    const token = localStorage.getItem("token");
    const timeLeft = getTokenTimeLeft(token);

    if (timeLeft <= 0) {
      // Hết hạn hoặc không có token -> Force Logout
      handleLogout();
      return;
    }

    // Thiết lập Timeout kích nổ chính xác tại thời điểm hết hạn
    const timeoutId = setTimeout(() => {
      alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
      handleLogout();
    }, timeLeft);

    // Nạp thông tin User
    const userRole = localStorage.getItem("role");
    const user = localStorage.getItem("username");
    const safeRole = userRole ? userRole.toUpperCase() : "";

    setUsername(user || "admin");
    setRole(safeRole);
    setChecked(true);

    // FETCH GIỜ ĐĂNG NHẬP TỪ DATABASE
    fetch(`${BASE_URL}/admin/me/last-login`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true" 
      }
    })
    .then(res => res.ok ? res.json() : Promise.reject())
    .then(data => setLastLoginTime(formatDateTime(data.time)))
    .catch(() => setLastLoginTime("Không xác định"));

    // Cleanup function để dọn dẹp timeout nếu component unmount
    return () => clearTimeout(timeoutId);
  }, [router]);

  // 2. Đồng bộ trạng thái Logout giữa nhiều Tab (Cross-Tab Sync)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "token" && !e.newValue) {
        // Tab khác đã đăng xuất -> Tab này cũng phải văng theo
        setChecked(false);
        router.replace("/");
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [router]);

  // 3. Xử lý UI Mobile Menu
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");
    setChecked(false);
    router.replace("/");
  };

  if (!checked) return null;

  // --- CẤU HÌNH MENU & PHÂN QUYỀN TRUY CẬP ---
  const menuItems = [
    { name: "Tổng quan", href: "/admin", allowedRoles: ["ADMIN"] },
    { name: "Phân quyền tài khoản", href: "/admin/users", allowedRoles: ["ADMIN"] }, 
    { name: "Quản lý giới thiệu chung", href: "/admin/about", allowedRoles: ["ADMIN", "ABOUT"] },
    { name: "Quản lý danh mục", href: "/admin/tags", allowedRoles: ["ADMIN", "TAGS"] },
    { name: "Giá xăng dầu", href: "/admin/prices", allowedRoles: ["ADMIN", "PRICES"] },
    { name: "Quản lý lĩnh vực hoạt động", href: "/admin/services-config", allowedRoles: ["ADMIN", "SERVICES"] },
    { name: "Quản lý bài viết", href: "/admin/posts", allowedRoles: ["ADMIN", "POSTS"] },
    { name: "Quản lý tuyển dụng", href: "/admin/recruitment", allowedRoles: ["ADMIN", "RECRUIT"] },
    { name: "Cài đặt đường dẫn", href: "/admin/settings", allowedRoles: ["ADMIN", "SETTINGS"] },
    { name: "Quản lí cửa hàng", href: "/admin/locations", allowedRoles: ["ADMIN", "LOCATIONS"] },
    { name: "Quản lí giao diện", href: "/admin/event", allowedRoles: ["ADMIN", "EVENTS"] },
    { name: "Quản lí đối tác", href: "/admin/partners", allowedRoles: ["ADMIN", "PARTNERS"] },
  ];

  const ROLE_TEMPLATES: Record<string, { name: string, features: string[] }> = {
    SALES: { name: "Nhân viên Kinh doanh", features: ["PRICES", "LOCATIONS", "PARTNERS"] },
    HR: { name: "Nhân viên Hành chính/Nhân sự", features: ["ABOUT", "RECRUIT", "POSTS"] },
    ADMIN: { name: "Quản trị viên hệ thống", features: ["ADMIN"] },
    CUSTOM: { name: "Tùy chỉnh (Tự ghép quyền)", features: [] }
  };

  const getRoleDisplay = () => {
    if (!role) return "Nhân viên";
    const userRoles = role.split(",");
    if (userRoles.includes("ADMIN")) return ROLE_TEMPLATES.ADMIN.name;
    const isSales = ROLE_TEMPLATES.SALES.features.some(f => userRoles.includes(f));
    const isHR = ROLE_TEMPLATES.HR.features.some(f => userRoles.includes(f));
    if (isSales && isHR) return ROLE_TEMPLATES.CUSTOM.name;
    if (isSales) return ROLE_TEMPLATES.SALES.name;
    if (isHR) return ROLE_TEMPLATES.HR.name;
    return "Nhân viên";
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans overflow-x-hidden">
      
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* --- SIDEBAR CHÍNH --- */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col shadow-2xl md:shadow-xl transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header Sidebar */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-700 bg-slate-950">
          <span className="text-xl font-bold text-blue-500 tracking-wider">CTV ADMIN</span>
          <button 
            className="md:hidden p-1 text-gray-400 hover:text-white rounded-md"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* User Info Kèm Giờ Đăng Nhập */}
        <div className="p-4 border-b border-gray-800 bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shrink-0 shadow-inner">
              {username.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-sm font-bold text-white truncate leading-tight">{username}</p>
              <p className="text-[11px] text-blue-300 font-semibold truncate mb-1">{getRoleDisplay()}</p>
              <div className="flex items-center gap-1 text-[10px] text-gray-400 bg-slate-900/50 py-0.5 px-1.5 rounded w-fit">
                <Clock size={10} className="text-gray-500" />
                <span className="truncate">{lastLoginTime}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto hide-scrollbar">
          {menuItems.map((item) => {
            const userRoles = role ? role.split(",") : [];
            const hasAccess = item.allowedRoles.some(r => userRoles.includes(r));
            if (!hasAccess) return null;

            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-gray-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span className="font-medium text-sm truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-700 bg-slate-950">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={18} />
            <span>Đăng xuất hệ thống</span>
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT WRAPPER --- */}
      <div className="flex-1 flex flex-col min-h-screen w-full md:ml-64 transition-all duration-300">
      
        <header className="h-16 bg-white shadow-sm sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <button 
               className="md:hidden p-2 -ml-2 text-gray-600 hover:text-blue-600 rounded-lg hover:bg-gray-100"
               onClick={() => setIsMobileMenuOpen(true)}
             >
               <Menu size={24} />
             </button>
             <h2 className="text-gray-700 font-semibold text-base md:text-lg truncate">Hệ thống quản trị</h2>
           </div>
           <div className="text-xs md:text-sm text-gray-500 shrink-0 hidden sm:block">Phiên bản 1.2.0</div>
        </header>
        
        <main className="flex-1 p-3 md:p-8 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}