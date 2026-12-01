// File: src/lib/api.ts (hoặc lib/api.ts)

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
    // 1. Tự động lấy token
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

    // 2. Tự động thiết lập Headers (Bao gồm Token và Bypass Ngrok)
    const headers = {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true", // Triệt tiêu màn hình chặn của Ngrok
        ...(token ? { "Authorization": `Bearer ${token}` } : {}),
        ...options.headers,
    };

    try {
        // Gọi API
        const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

        // 3. TỰ ĐỘNG ĐĂNG XUẤT NẾU LỖI 401 HOẶC 403
        if (response.status === 401 || response.status === 403) {
            // Chỉ đá về login nếu đang gọi API có chữ /admin/
            if (endpoint.includes("/admin/")) {
                if (typeof window !== "undefined") {
                    console.warn("Token hết hạn hoặc không có quyền. Tự động đăng xuất...");
                    localStorage.removeItem("token");
                    // Chuyển về trang đăng nhập (Sửa lại "/login" nếu trang đăng nhập của bạn tên khác)
                    window.location.href = "/login"; 
                }
            }
        }

        return response;
    } catch (error) {
        console.error("Lỗi fetch API:", error);
        throw error;
    }
};