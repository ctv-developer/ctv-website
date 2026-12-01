"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";
import { formatPriceDate, getPriceDateKey, getPriceTimestamp, isPriceActive } from "@/lib/price-date";
import { usePriceScheduleClock } from "@/hooks/use-price-schedule-clock";

export type FuelPrice = {
  id: string;
  name: string;
  unit: string;
  category?: 'xang' | 'dau'; 
  priceArea1: number;
  changeArea1: number;
  priceArea2: number;
  changeArea2: number;
  updatedAt: string;
  orderIndex?: number;
};

interface SimplePriceTableProps {
  fuelPrices: FuelPrice[];
  onLinkClick?: () => void; 
}

export default function SimplePriceTable({ fuelPrices, onLinkClick }: SimplePriceTableProps) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const latestDateRef = useRef("");
  const currentTime = usePriceScheduleClock(fuelPrices.map((fuel) => fuel.updatedAt));

  const cycles = useMemo(() => Array.from(new Set(
    fuelPrices
      .filter((fuel) => isPriceActive(fuel.updatedAt, currentTime))
      .map((fuel) => getPriceDateKey(fuel.updatedAt))
      .filter(Boolean),
  )).sort((a, b) => getPriceTimestamp(b) - getPriceTimestamp(a)), [fuelPrices, currentTime]);
  const cyclesKey = cycles.join("|");

  useEffect(() => {
    if (cycles.length === 0) return;
    const previousLatest = latestDateRef.current;
    const newestDate = cycles[0];
    latestDateRef.current = newestDate;
    setSelectedDate((current) => {
      if (!current || !cycles.includes(current) || current === previousLatest) return newestDate;
      return current;
    });
  }, [cyclesKey]);
  const rawDisplayedPrices = fuelPrices.filter(f =>
    getPriceDateKey(f.updatedAt) === selectedDate
    && isPriceActive(f.updatedAt, currentTime)
  );
  const displayedPrices = Array.from(
    rawDisplayedPrices.reduce((map, item) => {
        const existing = map.get(item.name);
        if (!existing || getPriceTimestamp(item.updatedAt) > getPriceTimestamp(existing.updatedAt)) {
            map.set(item.name, item);
        }
        return map;
    }, new Map<string, FuelPrice>()).values()
  ).sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

  const formatName = (fuel: FuelPrice) => {
    const prefix = fuel.category === 'dau' ? 'Dầu' : 'Xăng';
    if (fuel.name.toLowerCase().startsWith(prefix.toLowerCase())) {
      return fuel.name;
    }
    return `${prefix} ${fuel.name}`;
  };

  return (
    <div 
      className="bg-white p-4" 
      style={{ fontFamily: "'Khwan-Sans', sans-serif" }}
    >
      <table className="w-full text-base">
        <thead>
          <tr className="border-b-2 border-[#d52b1e] text-[#d52b1e]">
            <th className="text-left py-3 font-normal">Sản phẩm</th>
            <th className="text-right py-3 font-normal">Vùng 1</th>
            <th className="text-right py-3 font-normal">Vùng 2</th>
          </tr>
        </thead>
        <tbody>
          {displayedPrices.length > 0 ? (
            displayedPrices.map((fuel) => (
              <tr key={fuel.id} className="border-b-2 border-[#0039A6] last:border-0 hover:bg-gray-50 transition-colors">
                <td className="py-3 text-gray-900">{formatName(fuel)}</td>
                <td className="text-right py-3 text-gray-900">{fuel.priceArea1.toLocaleString("vi-VN")}</td>
                <td className="text-right py-3 text-gray-900">{fuel.priceArea2.toLocaleString("vi-VN")}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3} className="text-center py-6 text-gray-400">Đang tải giá...</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Combobox chọn Ngày & Logo bên phải */}
      <div className="flex justify-between items-end text-sm text-gray-500 mt-5 px-1 border-t border-gray-100 pt-4 gap-4">
        {/* CỘT TRÁI: Ô chọn kỳ điều hành */}
        <div className="flex flex-col flex-1 max-w-[240px]">
          <label className="text-xs font-bold text-gray-600 mb-1">Kỳ điều hành giá:</label>
          
          <select 
            className="border border-gray-300 rounded-lg p-2 text-sm bg-gray-50 text-gray-800 font-medium outline-none focus:ring-2 focus:ring-[#d52b1e] focus:border-transparent cursor-pointer w-full"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          >
            {cycles.length > 0 ? (
              cycles.map((cycle, index) => {
                const displayStr = formatPriceDate(cycle);
                
                return (
                  <option key={cycle} value={cycle}>
                    {index === 0 ? `(Mới nhất) ${displayStr}` : displayStr}
                  </option>
                );
              })
            ) : (
              <option>Đang tải...</option>
            )}
          </select>
        </div>
            
        <div className="flex flex-col items-end shrink-0 pb-1">
          <img 
            src="/logo-17.png" 
            alt="Logo" 
            className="h-6 md:h-7 w-auto mb-1 object-contain" 
          />
          <span className="text-xs italic text-gray-500 whitespace-nowrap">
            *đơn vị: VNĐ/lít
          </span>
        </div>
      </div>

      <Link 
        href="/he-thong-cua-hang" 
        className="mt-6 w-full bg-[#d52b1e] hover:bg-red-700 text-white font-normal text-base py-3 px-4 rounded-lg flex justify-center items-center gap-2 transition-colors shadow-sm"
        onClick={onLinkClick}
      >
        <MapPin className="w-5 h-5" /> Tìm kiếm cây xăng quanh bạn
      </Link>
    </div>
  );
}
