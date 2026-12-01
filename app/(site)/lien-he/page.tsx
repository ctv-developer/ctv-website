"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Mail, Send, Loader2, CheckCircle} from "lucide-react";

// Import Hook & Service
import { useSiteConfig } from "@/hooks/use-site-config";
import { sendOtpService, verifyOtpService, submitToGoogleFormService } from "@/hooks/use-otp";

export default function ContactPage() {
  const { config, isLoading } = useSiteConfig(); // Lấy config từ Backend

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
const Facebook = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
);
  // State OTP
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpInput, setOtpInput] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- 1. GỬI OTP ---
  const handleSendOtp = async () => {
    if (!formData.email) return alert("Vui lòng nhập Email trước!");
    
    setOtpLoading(true);
    const success = await sendOtpService(formData.email);
    setOtpLoading(false);

    if (success) {
      setOtpSent(true);
      alert("Mã xác thực đã được gửi vào email của bạn!");
    } else {
      alert("Gửi mã thất bại. Vui lòng kiểm tra lại email.");
    }
  };

  // --- 2. GỬI FORM (ĐÃ SỬA: LẤY ID TỪ CONFIG) ---
  const handleSubmit = async () => {
    // A. Validate Form
    if (!formData.fullName || !formData.email || !formData.phone || !formData.message) {
        return alert("Vui lòng điền đầy đủ thông tin!");
    }
    if (!otpInput) {
        return alert("Vui lòng nhập mã xác thực từ email!");
    }

    // B. Validate Config (Quan trọng: Kiểm tra xem Admin đã cấu hình chưa)
    if (isLoading) return; // Đang tải config thì chưa làm gì
    
    // Kiểm tra xem có Link Form và ID Họ tên chưa (các trường khác tương tự)
    if (!config.google_form_url || !config.entry_fullname) {
        return alert("Hệ thống liên hệ đang bảo trì (Chưa cấu hình Form). Vui lòng gọi trực tiếp Hotline.");
    }

    setLoading(true);
    try {
      // C. Xác thực OTP
      const isOtpValid = await verifyOtpService(formData.email, otpInput);
      if (!isOtpValid) throw new Error("Mã xác thực không đúng!");

      // D. Lấy ID từ Config (KHÔNG CÒN HARDCODE)
      const actionUrl = config.google_form_url;
      
      const entries = {
          // Ép kiểu string để đảm bảo TypeScript không báo lỗi
          fullName: config.entry_fullname || "",
          phone: config.entry_phone || "",
          email: config.entry_email || "",
          message: config.entry_message || "",
      };

      // E. Gửi qua Service
      await submitToGoogleFormService(actionUrl, entries, formData);

      // F. Thành công
      setStatus('success');
      setFormData({ fullName: "", email: "", phone: "", message: "" });
      setOtpInput("");
      setOtpSent(false);

    } catch (error: any) {
      console.error("Lỗi:", error);
      alert(error.message || "Có lỗi xảy ra");
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-blue-900 mb-4">Liên hệ với chúng tôi</h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Hãy để lại thông tin, đội ngũ CTV sẽ phản hồi sớm nhất.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* CỘT TRÁI: THÔNG TIN (Lấy từ Config luôn) */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="shadow-sm border-none h-full bg-blue-900 text-white">
                            <CardContent className="p-8 flex flex-col h-full justify-between">
                                <div>
                                    <h3 className="text-xl font-bold mb-6">Thông tin liên lạc</h3>
                                    <div className="space-y-6">
                                        <div className="flex items-start gap-4">
                                            <MapPin className="w-6 h-6 text-blue-300 mt-1" />
                                            <div>
                                                <p className="font-semibold">Địa chỉ:</p>
                                                <p className="text-blue-100 text-sm">{config.address || "Đang cập nhật..."}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Phone className="w-6 h-6 text-blue-300" />
                                            <div>
                                                <p className="font-semibold">Hotline:</p>
                                                <p className="text-blue-100 text-sm">{config.phone}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Mail className="w-6 h-6 text-blue-300" />
                                            <div>
                                                <p className="font-semibold">Email:</p>
                                                <div className="flex flex-col gap-1">
                                                    {(config.emails?.length ? config.emails : [config.email]).map((email) => (
                                                        <a key={email} href={`mailto:${email}`} className="text-blue-100 text-sm hover:text-white hover:underline break-all">
                                                            {email}
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Facebook className="w-6 h-6 text-blue-300" />
                                            <div>
                                                <p className="font-semibold">Facebook</p>
                                                <a href={config.facebook} target="_blank" className="text-blue-100 text-sm hover:underline">
                                                    Tuyển dụng xăng dầu - CTV
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* CỘT PHẢI: FORM */}
                    <div className="lg:col-span-2">
                        <Card className="shadow-sm border-none h-full">
                            <CardContent className="p-8">
                                {status === 'success' ? (
                                    <div className="flex flex-col items-center justify-center h-full py-10 text-center animate-in fade-in zoom-in">
                                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                                            <CheckCircle className="w-8 h-8"/>
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Gửi thành công!</h3>
                                        <p className="text-gray-500 mb-6">Thông tin của bạn đã được gửi đi.</p>
                                        <Button onClick={() => setStatus('idle')} variant="outline">Gửi tin nhắn khác</Button>
                                    </div>
                                ) : (
                                    <div className="space-y-5">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <Label htmlFor="fullName">Họ và tên <span className="text-red-500">*</span></Label>
                                                <Input id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="phone">Số điện thoại <span className="text-red-500">*</span></Label>
                                                <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email (Để nhận mã xác thực) <span className="text-red-500">*</span></Label>
                                            <div className="flex gap-2">
                                                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} disabled={otpSent} />
                                                <Button 
                                                    type="button" 
                                                    variant="secondary" 
                                                    onClick={handleSendOtp}
                                                    disabled={otpLoading || otpSent || !formData.email}
                                                    className="min-w-[100px]"
                                                >
                                                    {otpLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : (otpSent ? "Đã gửi" : "Lấy mã")}
                                                </Button>
                                            </div>
                                            {otpSent && <p className="text-xs text-green-600">Mã đã được gửi vào email.</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="message">Nội dung <span className="text-red-500">*</span></Label>
                                            <Textarea id="message" name="message" className="min-h-[120px]" value={formData.message} onChange={handleChange} />
                                        </div>

                                        {otpSent && (
                                            <div className="space-y-2 bg-blue-50 p-4 rounded-lg border border-blue-100">
                                                <Label>Nhập mã xác thực từ Email <span className="text-red-500">*</span></Label>
                                                <Input 
                                                    placeholder="Nhập 6 số..." 
                                                    value={otpInput} 
                                                    onChange={(e) => setOtpInput(e.target.value)} 
                                                    className="text-center text-lg tracking-widest font-bold"
                                                    maxLength={6}
                                                />
                                            </div>
                                        )}

                                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6" onClick={handleSubmit} disabled={loading || !otpSent}>
                                            {loading ? <Loader2 className="animate-spin mr-2"/> : <Send className="mr-2 w-5 h-5"/>}
                                            Gửi liên hệ
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}
