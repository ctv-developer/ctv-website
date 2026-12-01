// src/services/contact.service.ts

// src/services/contact.service.ts

export type ContactFormData = {
  fullName: string;
  email: string;
  phone: string;
  message: string;
};

// ĐÃ SỬA: Xóa bỏ dấu ngoặc kép, thêm fallback an toàn
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// 1. Gửi mã OTP
export async function sendOtpService(email: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/public/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return res.ok;
  } catch (error) {
    console.error("Lỗi gửi OTP:", error);
    return false;
  }
}

// ... (Các phần dưới giữ nguyên) ...

// 2. Xác thực mã OTP
export async function verifyOtpService(email: string, otp: string) {
  try {
    // ĐÃ SỬA: Thêm /public/ vào đường dẫn cho khớp với Backend
    const res = await fetch(`${API_BASE_URL}/public/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // ĐÃ SỬA: Thêm .trim() để cắt khoảng trắng lỡ tay bấm nhầm
      body: JSON.stringify({ email, otp: otp.trim() }), 
    });
    return res.ok;
  } catch (error) {
    console.error("Lỗi xác thực OTP:", error);
    return false;
  }
}

// 3. Gửi dữ liệu sang Google Form
export async function submitToGoogleFormService(
  actionUrl: string,
  entries: { fullName: string; phone: string; email: string; message: string },
  data: ContactFormData
) {
  try {
    const formDataToSend = new FormData();
    formDataToSend.append(entries.fullName, data.fullName);
    formDataToSend.append(entries.phone, data.phone);
    formDataToSend.append(entries.email, data.email);
    formDataToSend.append(entries.message, data.message);

    await fetch(actionUrl, {
      method: "POST",
      body: formDataToSend,
      mode: "no-cors",
    });
    
    return true;
  } catch (error) {
    console.error("Lỗi gửi Google Form:", error);
    throw error;
  }
}