"use client";

import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Navigation } from "lucide-react";
import { Location } from "@/hooks/use-locations"; 

export default function LocationCard({ loc }: { loc: Location }) {
    
    // 1. LẤY LINK NHÚNG (Chỉ dùng riêng cho thẻ <iframe> hiển thị)
    // Bóc tách lấy link từ chuỗi <iframe src="..."> trong Database
    const iframeSrc = loc.mapEmbedCode?.match(/src="([^"]+)"/)?.[1] || (loc.mapEmbedCode?.startsWith("http") ? loc.mapEmbedCode : "");

    // 2. LẤY LINK CLICK (Dùng để mở sang tab mới khi user bấm vào)
    // Cấu trúc link chuẩn của Google Maps (không bị chặn)
    const getClickableMapLink = () => {
        const query = encodeURIComponent(`${loc.name} ${loc.address}`);
        // Dùng API search chuẩn của Google Maps để nhảy đúng vị trí nhất có thể
        return `https://www.google.com/maps/search/?api=1&query=${query}`;
    };

    const finalMapLink = getClickableMapLink();

    return (
        <Card className="group relative overflow-hidden rounded-2xl border-0 bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col h-full">
            
            {/* Phần Hình Ảnh / Bản Đồ Nhúng */}
            <a 
                href={finalMapLink} 
                target="_blank" 
                rel="noreferrer"
                className="relative h-56 w-full shrink-0 bg-slate-100 overflow-hidden block"
            >
                {loc.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                        src={loc.img} 
                        alt={loc.name} 
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                ) : iframeSrc ? (
                    <div className="w-full h-full relative">
                        {/* Nhúng bản đồ hiển thị (Tuyệt đối tuân thủ luật phải dùng iframe của Google) */}
                        <iframe 
                            src={iframeSrc}
                            className="w-full h-full border-0 pointer-events-none" 
                            allowFullScreen 
                            loading="lazy"
                            title={`Bản đồ ${loc.name}`}
                        ></iframe>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-50">
                        <MapPin className="w-10 h-10 mb-2 opacity-20"/>
                        <span className="text-sm font-medium">Chưa có thông tin hình ảnh</span>
                    </div>
                )}
                
                {/* Lớp phủ báo hiệu bấm vào để xem Map */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white">
                    <div className="flex flex-col items-center">
                        <MapPin className="w-8 h-8 mb-2 animate-bounce"/>
                        <span className="font-bold text-sm">Xem trên Bản đồ lớn</span>
                    </div>
                </div>
            </a>

            {/* Phần Thông tin */}
            <CardContent className="relative flex flex-1 flex-col p-6">
                <h3 className="mb-4 text-lg font-extrabold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {loc.name}
                </h3>

                <div className="mb-6 space-y-3 text-sm text-gray-600 flex-1">
                    <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                        <span className="leading-relaxed font-medium">{loc.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 shrink-0 text-green-600" />
                        <a href={`tel:${loc.phone}`} className="font-bold hover:text-blue-600 transition-colors">{loc.phone}</a>
                    </div>
                </div>

                {/* Nút chỉ đường to bản */}
                <a 
                    href={finalMapLink}
                    target="_blank" 
                    rel="noreferrer"
                    className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50/50 border border-blue-100 py-3 text-sm font-bold text-blue-700 transition-all hover:bg-blue-600 hover:border-blue-600 hover:text-white"
                >
                    <Navigation className="h-4 w-4" /> Chỉ đường tới đây
                </a>
            </CardContent>
        </Card>
    );
}