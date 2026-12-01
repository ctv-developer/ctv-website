"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Save, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
// Đảm bảo bạn đã tạo file Editor.tsx ở bước trước
import Editor from "@/components/Editor"; 

export default function AdminIntroPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // 1. Load dữ liệu khi vào trang
  useEffect(() => {
    // Lấy dữ liệu từ localStorage (mô phỏng database)
    const savedData = localStorage.getItem("introPageData");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setTitle(parsed.title || "");
        setContent(parsed.content || "");
      } catch (e) {
        console.error("Lỗi parse dữ liệu", e);
      }
    } else {
      // Dữ liệu mẫu ban đầu
      setTitle("Giới Thiệu Chung");
      setContent("<p>Nhập nội dung giới thiệu tại đây...</p>");
    }
  }, []);

  // 2. Xử lý Lưu dữ liệu
  const handleSave = () => {
    if (!title.trim()) {
        alert("Vui lòng nhập tiêu đề!");
        return;
    }

    setLoading(true);
    
    // Mô phỏng gọi API (delay 1 giây)
    setTimeout(() => {
      const dataToSave = { title, content };
      localStorage.setItem("introPageData", JSON.stringify(dataToSave));
      setLoading(false);
      alert("Đã lưu nội dung thành công!");
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="w-5 h-5"/>
            </Button>
            <h1 className="text-2xl font-bold text-gray-800">Quản lý trang Giới Thiệu</h1>
          </div>
          
          <Button onClick={handleSave} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Lưu thay đổi
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cột trái: Cấu hình chung */}
            <div className="lg:col-span-1 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Thông tin trang</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Tiêu đề trang</label>
                            <Input 
                                value={title} 
                                onChange={(e) => setTitle(e.target.value)} 
                                placeholder="Ví dụ: Giới thiệu chung"
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Cột phải: Soạn thảo nội dung */}
            <div className="lg:col-span-2">
                <Card className="min-h-[500px] flex flex-col">
                    <CardHeader className="border-b bg-gray-50/50">
                        <CardTitle className="text-base">Nội dung chi tiết</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 flex-1">
                        <div className="space-y-2 h-full">
                             {/* Component Editor Tiptap */}
                             <Editor value={content} onChange={setContent} />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>

      </div>
    </div>
  );
}