"use client";

import { useState, useEffect } from "react";

export type LocationType = 'HEADQUARTER' | 'STORE' | 'AGENCY' | 'WAREHOUSE';

export type Location = {
    id: string; 
    name: string;
    address: string;
    phone: string;
    mapEmbedCode: string;
    type: LocationType; 
    img?: string; // THÊM TRƯỜNG NÀY ĐỂ HẾT BÁO LỖI
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function useLocations() {
    const [locations, setLocations] = useState<Location[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!API_URL) return;

        fetch(`${API_URL}/public/locations?t=${new Date().getTime()}`, {
            headers: {
                "ngrok-skip-browser-warning": "true",
                "Content-Type": "application/json"
            }
        })
            .then(res => {
                if (!res.ok) throw new Error("Lỗi tải dữ liệu");
                return res.json();
            })
            .then(data => {
                // Đã xóa console.log dữ liệu ở đây
                if (Array.isArray(data)) {
                    setLocations(data);
                }
            })
            .catch(() => {
                // Chỉ log lỗi ngắn gọn, không log toàn bộ object lỗi ra ngoài
                console.error("Failed to load locations.");
            })
            .finally(() => setLoading(false));
    }, []);

    // Tối ưu: Dùng useMemo nếu danh sách cực lớn, hoặc cứ để thế này nếu danh sách vừa phải
    const headquarters = locations.filter(l => l.type === 'HEADQUARTER');
    const stores = locations.filter(l => l.type === 'STORE' || !l.type); 
    const agencies = locations.filter(l => l.type === 'AGENCY');
        const warehouse = locations.filter(l => l.type === 'WAREHOUSE');

    return { locations, headquarters, stores, agencies, warehouse, loading };
}