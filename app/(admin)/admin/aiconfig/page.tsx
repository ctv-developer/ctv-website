"use client";

import { useEffect, useState } from "react";
import { Save, Bot, Key, Eye, EyeOff, Loader2, Settings } from "lucide-react";
import { toast } from "sonner";

export default function AdminConfigAIPage() {
  const [apiKey, setApiKey] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

  // 1. Tải cấu hình từ API của sếp (Dạng Mảng Object)
  useEffect(() => {
    const fetchConfigs = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/public/configs`);
        if (res.ok) {
          const data = await res.json(); // data là mảng [{key: "...", value: "..."}]
          
          // Lọc tìm đúng key của AI
          const keyConfig = data.find((item: any) => item.key === "ai_api_key");
          const promptConfig = data.find((item: any) => item.key === "ai_system_prompt");
          
          if (keyConfig) setApiKey(keyConfig.value || "");
          if (promptConfig) setSystemPrompt(promptConfig.value || "");
        }
      } catch (error) {
        toast.error("Không thể tải cấu hình từ máy chủ");
      } finally {
        setIsLoading(false);
      }
    };
    fetchConfigs();
  }, []);

  // 2. Lưu cấu hình (Gửi mảng Object lên API)
  const handleSave = async () => {
    if (!apiKey.trim() || !systemPrompt.trim()) {
      return toast.warning("Vui lòng không để trống API Key hoặc System Prompt");
    }

    setIsSaving(true);
    try {
      // Đóng gói thành List<SystemConfig> chuẩn theo API của sếp
      const payload = [
        { key: "ai_api_key", value: apiKey, label: "Mã khóa API Chatbot (OpenAI/Gemini)" },
        { key: "ai_system_prompt", value: systemPrompt, label: "Kịch bản cốt lõi cho Chatbot (System Prompt)" }
      ];

      const res = await fetch(`${API_BASE_URL}/api/admin/configs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Nhớ kèm token nếu sếp có chặn quyền Admin
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        toast.success("Đã lưu cấu hình AI thành công! Hệ thống sẽ áp dụng ngay lập tức.");
      } else {
        throw new Error();
      }
    } catch (error) {
      toast.error("Lỗi khi lưu cấu hình!");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-10 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6 font-sans">
      
      {/* HEADER */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-gray-900 flex items-center gap-2">
            <Settings className="w-6 h-6 text-blue-600" /> Cấu Hình Bot AI
          </h1>
          <p className="text-sm text-gray-500 mt-1">Quản lý "não bộ" và API Key của trợ lý ảo.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 md:px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-md transition-all disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Lưu Thiết Lập
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* API KEY */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <Key className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-bold text-gray-800">Mã Khóa API (API Key)</h2>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 block">Khóa bí mật kết nối máy chủ AI:</label>
            <div className="relative">
              <input 
                type={showKey ? "text" : "password"} 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Nhập API Key vào đây..."
                className="w-full bg-slate-50 border border-slate-200 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 block p-3 pr-12 font-mono"
              />
              <button 
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-blue-600"
              >
                {showKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* SYSTEM PROMPT */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <Bot className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-bold text-gray-800">Kịch Bản Cốt Lõi (System Prompt)</h2>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 block">Định hình tính cách, nhiệm vụ và dữ liệu cho AI:</label>
            <textarea 
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={15}
              placeholder="Bạn là trợ lý AI..."
              className="w-full bg-slate-50 border border-slate-200 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 block p-4 leading-relaxed resize-y"
            />
          </div>
        </div>

      </div>
    </div>
  );
}