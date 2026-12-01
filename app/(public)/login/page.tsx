"use client";
import Image from "next/image";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function LoginPage() {
  // Quản lý các bước: enter_email -> enter_password -> forgot -> otp
  const [step, setStep] = useState<"enter_email" | "enter_password" | "forgot" | "otp">("enter_email");
  const [loading, setLoading] = useState(false);

  // State tổng hợp cho tất cả các trường
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // --- 1. XỬ LÝ KIỂM TRA EMAIL TRƯỚC ---
  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_URL}/auth/check-email?email=${email}`, {
        headers: { "ngrok-skip-browser-warning": "true" }
      });
      if (res.ok) {
        setStep("enter_password"); // Email đúng -> Chuyển sang cho nhập password
      } else {
        setErrorMsg("Email chưa được đăng ký trong hệ thống!");
      }
    } catch (err) {
      setErrorMsg("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  // --- 2. XỬ LÝ ĐĂNG NHẬP & CHUYỂN HƯỚNG ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true" 
        },
        body: JSON.stringify({ email, password }), // Gửi email thay vì username
      });

      if (!res.ok) throw new Error("Sai mật khẩu!");

      const data = await res.json();
      const tokenValue = data.token || data.accessToken || data.jwt;

      if (!tokenValue) throw new Error("Backend không trả về Token!");

      localStorage.setItem("token", tokenValue);
      localStorage.setItem("username", data.username);
      localStorage.setItem("role", data.role);
      localStorage.setItem("email", email);

      // ĐÃ SỬA: CHUYỂN HƯỚNG VÀO TRANG TỔNG QUAN
      const userRoles = data.role ? data.role.split(",") : [];
      
      // Nếu có quyền (Khác user thường) thì cho vào thẳng /admin
      if (userRoles.length > 0 && !userRoles.includes("USER")) {
        window.location.href = "/admin"; 
      } else {
        window.location.href = "/"; // Người dùng vãng lai ra trang chủ
      }

    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  // --- 3. XỬ LÝ GỬI OTP QUÊN MẬT KHẨU ---
  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password?email=${email}`, {
        method: "POST",
        headers: { "ngrok-skip-browser-warning": "true" }
      });
      if (!res.ok) throw new Error("Email không tồn tại!");
      alert("Mã OTP đã gửi! (Vui lòng xem trong Console của Spring Boot)");
      setStep("otp");
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  // --- 4. XỬ LÝ XÁC NHẬN OTP & ĐỔI MẬT KHẨU ---
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true" 
        },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      if (!res.ok) throw new Error("OTP sai hoặc đã hết hạn!");
      alert("Đổi mật khẩu thành công!");
      setStep("enter_password");
      setPassword(""); // Reset ô mật khẩu
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-sm">
        <CardContent className="p-6">
          <div className="flex justify-center mb-4">
            <Image src="/ctv.jpg" alt="CTV Logo" width={60} height={60} />
          </div>

          <h1 className="text-2xl font-bold text-center mb-6">
            {step === "enter_email" && "Đăng nhập"}
            {step === "enter_password" && "Nhập mật khẩu"}
            {step === "forgot" && "Quên mật khẩu"}
            {step === "otp" && "Xác nhận OTP"}
          </h1>

          {errorMsg && <p className="text-red-500 text-sm text-center mb-4">{errorMsg}</p>}
          {step === "enter_password" && <p className="text-center text-sm text-gray-500 mb-4">Tài khoản: {email}</p>}

          {/* BƯỚC 1: NHẬP EMAIL */}
          {step === "enter_email" && (
            <form onSubmit={handleCheckEmail} className="space-y-4">
              <input
                type="email"
                placeholder="Nhập Email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:border-blue-500"
                required
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Đang kiểm tra..." : "Tiếp tục"}
              </Button>
            </form>
          )}

          {/* BƯỚC 2: NHẬP MẬT KHẨU */}
          {step === "enter_password" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:border-blue-500"
                required
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Đang xử lý..." : "Đăng nhập"}
              </Button>
              <div className="flex justify-between text-sm mt-2 px-1">
                <button type="button" onClick={() => setStep("enter_email")} className="text-gray-500 hover:text-black">
                  Đổi Email
                </button>
                <button type="button" onClick={() => setStep("forgot")} className="text-blue-600">
                  Quên mật khẩu?
                </button>
              </div>
            </form>
          )}

          {/* BƯỚC 3: FORM QUÊN MẬT KHẨU (GỬI OTP) */}
          {step === "forgot" && (
            <form onSubmit={handleRequestOTP} className="space-y-4">
              <p className="text-sm text-gray-500 text-center">Xác nhận email để nhận mã OTP</p>
              <input
                type="email"
                placeholder="Email đăng ký"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none"
                required
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Đang gửi..." : "Gửi mã OTP"}
              </Button>
              <div className="text-center mt-2">
                <button type="button" onClick={() => setStep("enter_email")} className="text-sm text-gray-500">
                  Quay lại đăng nhập
                </button>
              </div>
            </form>
          )}

          {/* BƯỚC 4: FORM NHẬP OTP & MK MỚI */}
          {step === "otp" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <input
                placeholder="Mã OTP (Xem ở Console Backend)"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:border-blue-500"
                required
              />
              <input
                type="password"
                placeholder="Mật khẩu mới"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:border-blue-500"
                required
              />
              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={loading}>
                {loading ? "Đang lưu..." : "Đổi mật khẩu"}
              </Button>
            </form>
          )}

        </CardContent>
      </Card>
    </div>
  );
}