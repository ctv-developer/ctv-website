"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, Loader2, Globe, Mail, MapPin, Server, Database, PlayCircle, Link as LinkIcon, Wand2, Briefcase, Plus, Trash2, Download, HardDriveDownload } from "lucide-react";
import MaintenanceControl from "@/app/(admin)/components/MaintenanceControl";
import PostApprovalControl from "@/app/(admin)/components/PostApprovalControl";
import { parseContactEmails, serializeContactEmails } from "@/lib/contact-emails";
type Config = {
  id?: string;
  key: string;
  value: string;
  label: string;
};

// Lấy base URL từ môi trường, dự phòng là localhost nếu chưa set
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
const Youtube = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" /><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" /></svg>
);
// Hàm helper để tách ID Youtube
function getYouTubeId(url: string | undefined) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

// Hàm parse Google Form Link (Dành cho Form Liên hệ)
function parseGoogleFormLink(link: string) {
    try {
        const urlParams = new URLSearchParams(link.split("?")[1]);
        const result: Record<string, string> = {};
        
        // Base URL (Action URL)
        if(link.includes("/viewform")) {
            result.actionUrl = link.split("/viewform")[0] + "/formResponse";
        }

        // Tìm ID
        urlParams.forEach((value, key) => {
            const keyword = value.toUpperCase().trim();
            if (["FULLNAME", "HO_TEN", "HOTEN", "NAME", "TEN"].some(k => keyword.includes(k))) {
                result.entry_fullname = key;
            }
            else if (["PHONE", "SDT", "MOBILE", "TEL"].some(k => keyword.includes(k))) {
                result.entry_phone = key;
            }
            else if (["EMAIL", "MAIL"].some(k => keyword.includes(k))) {
                result.entry_email = key;
            }
            else if (["MESSAGE", "LOI_NHAN", "CONTENT", "NOI_DUNG"].some(k => keyword.includes(k))) {
                result.entry_message = key;
            }
        });
        return result;
    } catch (e) {
        return null;
    }
}

// Component nhập Video
const VideoInput = ({ value, onChange, placeholder }: { value: string, onChange: (val: string) => void, placeholder: string }) => {
    const videoId = getYouTubeId(value);
    return (
        <div className="space-y-3">
            <div className="relative">
                <Youtube className="absolute left-3 top-2.5 h-4 w-4 text-red-500" />
                <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="pl-9" />
            </div>
            {videoId && (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-black/5 shadow-inner max-w-sm">
                    <iframe className="w-full h-full" src={`https://www.youtube.com/embed/${videoId}`} title="Preview" allowFullScreen />
                </div>
            )}
        </div>
    )
}

const EmailListInput = ({ value, onChange }: { value: string, onChange: (value: string) => void }) => {
    const [draftEmail, setDraftEmail] = useState("");
    const emails = parseContactEmails(value);

    const addEmail = () => {
        const email = draftEmail.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert("Email không hợp lệ.");
            return;
        }
        onChange(serializeContactEmails([...emails, email]));
        setDraftEmail("");
    };

    return (
        <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
            <div className="flex flex-col sm:flex-row gap-2">
                <Input
                    type="email"
                    value={draftEmail}
                    onChange={(event) => setDraftEmail(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            event.preventDefault();
                            addEmail();
                        }
                    }}
                    placeholder="Nhập email liên hệ mới..."
                    className="bg-white"
                />
                <Button type="button" onClick={addEmail} className="bg-blue-600 sm:w-auto">
                    <Plus className="w-4 h-4 mr-2" /> Thêm email
                </Button>
            </div>
            <div className="space-y-2">
                {emails.length === 0 ? (
                    <p className="text-sm text-gray-500">Chưa có email liên hệ.</p>
                ) : emails.map((email) => (
                    <div key={email} className="flex items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2">
                        <span className="min-w-0 break-all text-sm font-medium text-gray-700">{email}</span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onChange(serializeContactEmails(emails.filter((item) => item !== email)))}
                            className="shrink-0 text-red-500 hover:bg-red-50 hover:text-red-600"
                            title="Xóa email"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
            </div>
            <p className="text-xs text-gray-500">Email đầu tiên được dùng làm địa chỉ mặc định; toàn bộ danh sách sẽ xuất hiện ở trang liên hệ và footer.</p>
        </div>
    );
};

// Component chung cho các section
const ConfigSection = ({ items, icon: Icon, onChange }: { items: Config[], icon: any, onChange: (key: string, val: string) => void }) => (
    <div className="grid gap-6">
        {items.map((config) => {
            const isVideoConfig = config.key === 'video_link' || config.key === 'youtube_link';
            return (
                <div key={config.key} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-start border-b pb-6 last:border-0 last:pb-0">
                    <Label className="md:col-span-1 font-medium text-gray-600 flex items-center gap-2 mt-3">
                        <Icon className="w-4 h-4 text-blue-500"/> {config.label}
                    </Label>
                    <div className="md:col-span-3">
                        {config.key === 'company_email' ? (
                            <EmailListInput value={config.value || ""} onChange={(value) => onChange(config.key, value)} />
                        ) : isVideoConfig ? (
                            <VideoInput value={config.value || ""} onChange={(val) => onChange(config.key, val)} placeholder="Dán link Youtube..." />
                        ) : (
                            <Input 
                                type={config.key.includes("password") ? "password" : "text"}
                                value={config.value || ""} 
                                onChange={(e) => onChange(config.key, e.target.value)}
                                placeholder={`Nhập ${config.label}...`}
                                className="bg-white"
                            />
                        )}
                        {config.key === 'google_form_url' && (
                            <p className="text-[11px] text-gray-400 mt-1 italic">Link kết thúc bằng /formResponse</p>
                        )}
                    </div>
                </div>
            );
        })}
    </div>
);

export default function SettingsPage() {
  const [configs, setConfigs] = useState<Config[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  
  // State cho link nhập nhanh (Liên hệ)
  const [quickLink, setQuickLink] = useState(""); 

  const fetchConfigs = () => {
    setFetching(true);
    const token = localStorage.getItem("token");
    fetch(`${API_URL}/admin/configs`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true"
      }
    })
      .then((res) => res.json())
      .then((data) => setConfigs(data))
      .catch(console.error)
      .finally(() => setFetching(false));
  };

  useEffect(() => { fetchConfigs(); }, []);

  const handleChange = (key: string, newValue: string) => {
    setConfigs((prev) => prev.map((c) => (c.key === key ? { ...c, value: newValue } : c)));
  };

  // HÀM TỰ ĐỘNG ĐIỀN FORM LIÊN HỆ
  const handleAutoFill = () => {
      const parsed = parseGoogleFormLink(quickLink);
      if (!parsed) {
          alert("Link không hợp lệ! Vui lòng kiểm tra lại.");
          return;
      }

      setConfigs(prev => prev.map(c => {
          if (c.key === 'google_form_url' && parsed.actionUrl) return { ...c, value: parsed.actionUrl };
          if (c.key === 'entry_fullname' && parsed.entry_fullname) return { ...c, value: parsed.entry_fullname };
          if (c.key === 'entry_phone' && parsed.entry_phone) return { ...c, value: parsed.entry_phone };
          if (c.key === 'entry_email' && parsed.entry_email) return { ...c, value: parsed.entry_email };
          if (c.key === 'entry_message' && parsed.entry_message) return { ...c, value: parsed.entry_message };
          return c;
      }));
      
      alert("Đã tự động điền các trường tìm thấy!");
  };

  const handleSave = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_URL}/admin/configs`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true" 
        },
        body: JSON.stringify(configs),
      });
      
      if(res.ok) alert("Đã lưu cấu hình thành công!");
      else {
        const errText = await res.text();
        alert(`Lỗi khi lưu! ${errText}`);
      }
    } catch (e) { alert("Lỗi kết nối server!"); } 
    finally { setLoading(false); }
  };

  const handleInit = async () => {
    if(!confirm("Bạn có chắc chắn muốn khởi tạo lại dữ liệu mẫu? Cảnh báo: Việc này có thể ghi đè cấu hình hiện tại!")) return;
    try {
        const res = await fetch(`${API_URL}/public/init`, {
           headers: { "ngrok-skip-browser-warning": "true" }
        });
        
        if (res.ok) {
           alert("Khởi tạo thành công! Đang tải lại...");
           fetchConfigs();
        } else {
           alert("Khởi tạo thất bại!");
        }
    } catch (e) { alert("Lỗi kết nối server khi khởi tạo"); }
  }

  const handleBackup = async () => {
    setBackingUp(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/admin/backup`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });
      if (!response.ok) throw new Error(await response.text());

      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") || "";
      const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1]
        || `ctv-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert("Không thể tải bản backup. Vui lòng thử lại.");
    } finally {
      setBackingUp(false);
    }
  };

  // Phân loại Configs
  const contactConfigs = configs.filter(c => c.key.startsWith("company_"));
  const mailConfigs = configs.filter(c => c.key.startsWith("mail_"));
  const formConfigs = configs.filter(c => c.key.startsWith("google_") || c.key.startsWith("entry_"));
  
  // Trích xuất riêng Link Form Tuyển Dụng
  const recruitmentConfig = configs.find(c => c.key === 'recruitment_form_url') || { key: 'recruitment_form_url', value: '', label: 'Link Google Form Tuyển Dụng' };
  
  // Loại bỏ các key đặc biệt khỏi mục Khác
  const otherConfigs = configs.filter(c => 
      !c.key.startsWith("company_") && 
      !c.key.startsWith("mail_") && 
      !c.key.startsWith("google_") && 
      !c.key.startsWith("entry_") &&
      c.key !== "recruitment_form_url"
      && c.key !== "maintenance_mode"
      && c.key !== "post_approval_enabled"
  );

  if (fetching) return <div className="p-10 text-center"><Loader2 className="animate-spin mx-auto w-8 h-8 text-blue-600"/></div>;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-blue-900">Cấu hình hệ thống</h1>
        {configs.length === 0 && (
            <Button onClick={handleInit} variant="outline" className="border-red-500 text-red-600 hover:bg-red-50">
                <Database className="w-4 h-4 mr-2"/> Khởi tạo dữ liệu mẫu
            </Button>
        )}
      </div>
<MaintenanceControl />
      <PostApprovalControl />
      <Card className="border-emerald-200 bg-emerald-50/40">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-emerald-800"><HardDriveDownload className="w-5 h-5" /> Sao lưu dữ liệu</CardTitle>
          <CardDescription>Tải toàn bộ dữ liệu MongoDB về máy cá nhân dưới dạng JSON Extended.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={handleBackup} disabled={backingUp} className="bg-emerald-600 hover:bg-emerald-700">
            {backingUp ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            {backingUp ? "Đang tạo bản backup..." : "Tải backup về máy"}
          </Button>
        </CardContent>
      </Card>
      <Tabs defaultValue="contact" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:w-[600px] bg-blue-50">
          <TabsTrigger value="contact">Thông tin chung</TabsTrigger>
          <TabsTrigger value="mail">Email Server</TabsTrigger>
          <TabsTrigger value="form">Tuyển dụng & Form</TabsTrigger>
        </TabsList>

        <TabsContent value="contact" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Globe className="w-5 h-5"/> Thông tin công ty</CardTitle>
                    <CardDescription>Quản lý thông tin liên hệ và Video giới thiệu.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ConfigSection items={contactConfigs} icon={MapPin} onChange={handleChange} />
                    {otherConfigs.length > 0 && (
                        <div className="mt-8 pt-6 border-t">
                            <h4 className="font-bold mb-4 text-blue-600 text-sm uppercase flex items-center gap-2">
                                <PlayCircle className="w-4 h-4"/> Cấu hình Media & Khác
                            </h4>
                            <ConfigSection items={otherConfigs} icon={Youtube} onChange={handleChange} />
                        </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="mail" className="mt-6">
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Server className="w-5 h-5"/> Cấu hình gửi Email (SMTP)</CardTitle></CardHeader>
                <CardContent className="space-y-4"><ConfigSection items={mailConfigs} icon={Mail} onChange={handleChange} /></CardContent>
            </Card>
        </TabsContent>

        {/* TAB GOOGLE FORM & TUYỂN DỤNG */}
        <TabsContent value="form" className="mt-6 space-y-6">
            
            {/* 1. KHU VỰC NHẬP LINK TUYỂN DỤNG DÀNH CHO NÚT APPLY */}
            <Card className="border-green-200 shadow-sm">
                <CardHeader className="bg-green-50/50 border-b border-green-100 pb-4">
                    <CardTitle className="flex items-center gap-2 text-green-700">
                        <Briefcase className="w-5 h-5"/> Link Form Ứng Tuyển (Tuyển dụng)
                    </CardTitle>
                    <CardDescription>
                        Đường dẫn này sẽ được mở ra sang Tab mới khi ứng viên bấm vào nút <b>"Ứng tuyển ngay"</b> trên website.
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="flex items-center relative">
                        <LinkIcon className="absolute left-3 w-4 h-4 text-green-600" />
                        <Input 
                            value={recruitmentConfig.value}
                            onChange={(e) => {
                                const val = e.target.value;
                                setConfigs(prev => {
                                    const exists = prev.find(c => c.key === 'recruitment_form_url');
                                    if (exists) return prev.map(c => c.key === 'recruitment_form_url' ? { ...c, value: val } : c);
                                    return [...prev, { key: 'recruitment_form_url', value: val, label: 'Link Google Form Tuyển Dụng' }];
                                });
                            }}
                            placeholder="Nhập đường dẫn Google Form tuyển dụng (Ví dụ: https://docs.google.com/forms/d/e/.../viewform)"
                            className="pl-9 bg-white border-green-200 focus-visible:ring-green-500 font-medium"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* 2. KHU VỰC AUTO-FILL CHO FORM LIÊN HỆ */}
            <Card className="bg-blue-50 border-blue-100">
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full">
                            <Label className="mb-2 block font-bold text-blue-700">Dán Link Google Form (Liên hệ) để TỰ ĐỘNG lấy ID:</Label>
                            <Input 
                                value={quickLink} 
                                onChange={(e) => setQuickLink(e.target.value)} 
                                placeholder="https://docs.google.com/forms/d/e/.../viewform"
                                className="bg-white border-blue-200"
                            />
                        </div>
                        <Button onClick={handleAutoFill} className="bg-blue-600 hover:bg-blue-700 min-w-[140px]">
                            <Wand2 className="w-4 h-4 mr-2" /> Tự động lấy ID
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* 3. CHI TIẾT CẤU HÌNH FORM LIÊN HỆ */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Database className="w-5 h-5"/> Chi tiết cấu hình Form Liên hệ</CardTitle>
                    <CardDescription>Các trường bên dưới sẽ tự động điền khi bạn dùng chức năng lấy ID bên trên.</CardDescription>
                </CardHeader>
                <CardContent>
                      <ConfigSection items={formConfigs} icon={LinkIcon} onChange={handleChange} />
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>

      {/* NÚT LƯU NỔI BÊN DƯỚI */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl bg-white/90 p-4 border rounded-xl shadow-2xl backdrop-blur-md flex justify-between items-center z-50">
            <span className="text-sm font-medium text-gray-500 hidden sm:block">Hãy kiểm tra kỹ thông tin trước khi lưu.</span>
            <Button onClick={handleSave} disabled={loading} className="bg-blue-600 hover:bg-blue-700 min-w-[150px] shadow-md w-full sm:w-auto">
                {loading ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 w-4 h-4" />}
                Lưu toàn bộ cấu hình
            </Button>
      </div>
    </div>
  );
}
