"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";


export default function NewsPage() {
    const [data, setData] = useState<{ title: string, content: string } | null>(null);

    useEffect(() => {
        // Lấy dữ liệu (Giống cách Admin lấy, thực tế nên gọi API)
        const savedData = localStorage.getItem("introPageData");
        if (savedData) {
            setData(JSON.parse(savedData));
        } else {
            // Dữ liệu mẫu (Fallback) nếu chưa có ai sửa
            setData({
                title: "Giới Thiệu Chung",
                content: `<p>Dữ liệu chưa được cập nhật...</p>`
            });
        }
    }, []);

    if (!data) {
        return <div className="min-h-screen bg-gray-100 p-10 flex justify-center">Đang tải...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="flex justify-center px-4 py-10">
                <Card className="w-full max-w-6xl rounded-2xl shadow-lg">
                    <CardContent className="p-10">
                        {/* 1. Tiêu đề động */}
                        <div className="flex justify-font mb-6">
                            <h2 className="text-3xl font-bold border-b-4 border-blue-600 pb-2">
                                {data.title}
                            </h2>
                        </div>

                        {/* 2. Nội dung HTML động */}
                        {/* dangerouslySetInnerHTML là bắt buộc để hiển thị HTML lưu từ Editor */}
                        <div 
                            className="text-lg leading-relaxed text-gray-700 editor-content"
                            dangerouslySetInnerHTML={{ __html: data.content }}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}