"use client";

import { useState, useEffect } from "react";
import { parseContactEmails } from "@/lib/contact-emails";

// 1. Lấy link từ biến môi trường thay vì localhost
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type SiteConfig = {
    phone: string;
    zalo: string;
    facebook: string;
    map: string;
    email: string;
    emails: string[];
    address: string;
    address2: string; // THÊM MỚI: Biến lưu Văn phòng giao dịch
    company_address2?: string; // Dùng dự phòng cho Footer
    google_form_url: string;
    recruitment_form_url?: string;
    youtube_link: string;
    video_link: string;
    entry_fullname?: string;
    entry_phone?: string;
    entry_email?: string;
    entry_message?: string;
};

const defaultConfig: SiteConfig = {
    phone: "0988888888",
    zalo: "#",
    facebook: "#",
    map: "#",
    email: "lienhe@ctv.com.vn",
    emails: ["lienhe@ctv.com.vn"],
    address: "Hà Nội",
    address2: "Đang cập nhật...", // THÊM MỚI
    google_form_url: "",
    recruitment_form_url: "", 
    youtube_link: "",
    video_link: ""
};

export function useSiteConfig() {
    const [config, setConfig] = useState<SiteConfig>(defaultConfig);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!API_URL) {
            setIsLoading(false);
            return;
        }

        // 2. Thêm header ngrok-skip-browser-warning để tránh lỗi 403 khi dùng ngrok
        fetch(`${API_URL}/public/configs?t=${new Date().getTime()}`, {
            headers: {
                "ngrok-skip-browser-warning": "true",
                "Content-Type": "application/json"
            }
        })
            .then((res) => {
                if (!res.ok) throw new Error("Cấu hình không tồn tại");
                return res.json();
            })
            .then((data) => {
                if (Array.isArray(data)) {
                    const newConfig = { ...defaultConfig };
                    
                    const findVal = (key: string) => data.find((c: any) => c.key === key)?.value;

                    newConfig.phone = findVal("company_phone") || newConfig.phone;
                    newConfig.zalo = findVal("company_zalo") || newConfig.zalo;
                    newConfig.facebook = findVal("company_facebook") || newConfig.facebook;
                    newConfig.map = findVal("company_map_url") || newConfig.map;
                    newConfig.emails = parseContactEmails(findVal("company_email"));
                    if (newConfig.emails.length === 0) newConfig.emails = defaultConfig.emails;
                    newConfig.email = newConfig.emails[0];
                    
                    // ĐÃ SỬA LẠI KHÔNG BỊ GÁN ĐÈ
                    newConfig.address = findVal("company_address") || newConfig.address;
                    newConfig.address2 = findVal("company_address2") || newConfig.address2;
                    newConfig.company_address2 = newConfig.address2; // Đồng bộ biến cho gọn
                    
                    newConfig.google_form_url = findVal("google_form_url") || newConfig.google_form_url;
                    newConfig.recruitment_form_url = findVal("recruitment_form_url") || newConfig.recruitment_form_url; 
                    newConfig.youtube_link = findVal("youtube_link") || newConfig.youtube_link;
                    newConfig.video_link = findVal("video_link") || newConfig.video_link;
                    newConfig.entry_fullname = findVal("entry_fullname");
                    newConfig.entry_phone = findVal("entry_phone");
                    newConfig.entry_email = findVal("entry_email");
                    newConfig.entry_message = findVal("entry_message");

                    setConfig(newConfig);
                }
            })
            .catch((err) => {
                // Không log toàn bộ lỗi ra console môi trường client để bảo mật
                console.error("Site configuration could not be loaded.");
            })
            .finally(() => setIsLoading(false));
    }, []);

    return { config, isLoading };
}
