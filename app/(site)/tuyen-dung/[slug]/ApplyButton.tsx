"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Send, Loader2, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useSiteConfig } from "@/hooks/use-site-config";
export const runtime = 'edge';
export default function ApplyButton({ jobTitle }: { jobTitle: string }) {
    // 1. Lấy config từ Hook
    const { config, isLoading } = useSiteConfig();
    const [isOpen, setIsOpen] = useState(false);

    // 2. Logic chọn Link: Ưu tiên link tuyển dụng riêng -> Nếu không có thì lấy link chung -> Link rỗng
    // Ép kiểu (config as any) để truy cập key 'recruitment_form_url' chưa khai báo trong Type
    const recUrl = (config as any)?.recruitment_form_url || config?.google_form_url || "";

    // 3. Hàm xử lý chuyển đổi Link API -> Link Iframe
    const getIframeUrl = (url: string) => {
        if (!url) return "";
        
        let viewUrl = url;
        // Nếu link là formResponse (để gửi API) -> đổi sang viewform (để xem)
        if (viewUrl.includes("formResponse")) {
            viewUrl = viewUrl.replace("formResponse", "viewform");
        }
        
        // Thêm tham số embedded để ẩn header/footer của Google
        if (!viewUrl.includes("embedded=true")) {
            viewUrl += viewUrl.includes("?") ? "&embedded=true" : "?embedded=true";
        }
        
        return viewUrl;
    };

    const formUrl = getIframeUrl(recUrl);

    // 4. Hàm fallback gửi mail nếu chưa cấu hình form
    const handleFallback = () => {
        const email = config.email || "tuyendung@ctv.com.vn";
        window.location.href = `mailto:${email}?subject=Ung tuyen: ${jobTitle}`;
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button 
                    className="w-full h-12 text-base bg-blue-600 hover:bg-blue-700 font-bold shadow-md transition-all"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2"/>
                    ) : (
                        <Send className="w-4 h-4 mr-2"/>
                    )}
                    Nộp hồ sơ ngay
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[600px] h-[85vh] flex flex-col p-0 overflow-hidden bg-white">
                <DialogHeader className="px-6 py-4 border-b flex flex-row items-center justify-between bg-gray-50">
                    <div>
                        <DialogTitle className="text-blue-900 font-bold text-lg">
                            Ứng tuyển vị trí
                        </DialogTitle>
                        <p className="text-sm text-blue-600 font-medium mt-1">{jobTitle}</p>
                    </div>
                </DialogHeader>

                <div className="flex-1 w-full h-full bg-gray-100 relative">
                    {formUrl ? (
                        <iframe 
                            src={formUrl} 
                            width="100%" 
                            height="100%" 
                            className="border-none w-full h-full block"
                            title="Form ứng tuyển"
                            loading="lazy"
                        >
                            Đang tải biểu mẫu...
                        </iframe>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full p-6 text-center space-y-4">
                            <AlertCircle className="w-12 h-12 text-gray-300"/>
                            <p className="text-gray-500">Chưa cấu hình biểu mẫu tuyển dụng.</p>
                            <Button onClick={handleFallback} variant="outline" className="mt-2">
                                Gửi CV qua Email ({config.email})
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}