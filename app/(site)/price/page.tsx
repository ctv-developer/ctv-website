"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { formatPriceDate, getPriceDateKey, getPriceTimestamp, isPriceActive } from "@/lib/price-date";
import { usePriceScheduleClock } from "@/hooks/use-price-schedule-clock";

export type FuelPrice = {
  id: string;
  name: string;
  unit: string;
  priceArea1: number;
  priceArea2: number;
  changeArea1?: number; 
  changeArea2?: number; 
  updatedAt: string;
  computedChangeA1?: number; // Lưu giá chênh lệch Vùng 1 tự tính
  computedChangeA2?: number; // Lưu giá chênh lệch Vùng 2 tự tính
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function FuelDashboard() {
  const [allPrices, setAllPrices] = useState<FuelPrice[]>([]); 
  const [filteredPrices, setFilteredPrices] = useState<FuelPrice[]>([]); 
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const latestDateRef = useRef("");
  const currentTime = usePriceScheduleClock(allPrices.map((item) => item.updatedAt));

  const availableDates = useMemo(() => Array.from(
    new Set(
      allPrices
        .filter((item) => isPriceActive(item.updatedAt, currentTime))
        .map((item) => getPriceDateKey(item.updatedAt))
        .filter(Boolean),
    ),
  ).sort((a, b) => getPriceTimestamp(b) - getPriceTimestamp(a)), [allPrices, currentTime]);

  const availableDatesKey = availableDates.join("|");

  useEffect(() => {
    if (availableDates.length === 0) return;
    const previousLatest = latestDateRef.current;
    const newestDate = availableDates[0];
    latestDateRef.current = newestDate;
    setSelectedDate((current) => {
      if (!current || !availableDates.includes(current) || current === previousLatest) return newestDate;
      return current;
    });
  }, [availableDatesKey]);

  // 1. GỌI API LẤY TOÀN BỘ DATA
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch(`${API_URL}/public/prices`, {
          headers: {
            "ngrok-skip-browser-warning": "true",
            "Content-Type": "application/json"
          }
        });
        
        if (res.ok) {
          const data: FuelPrice[] = await res.json();
          setAllPrices(data);

        }
      } catch (error) {
        console.error("Lỗi lấy giá xăng:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
  }, []);

  // 2. LOGIC TỰ ĐỘNG LỌC BẢN MỚI NHẤT & TÍNH CHÊNH LỆCH (+/-) KHI ĐỔI NGÀY
  useEffect(() => {
    if (selectedDate && allPrices.length > 0) {
      // Hàm tiện ích: Lọc lấy 1 bản ghi mới nhất cho mỗi mặt hàng trong 1 ngày cụ thể
      const getLatestPricesForDate = (targetDate: string) => {
        const rawPrices = allPrices.filter(item =>
          getPriceDateKey(item.updatedAt) === targetDate
          && isPriceActive(item.updatedAt, currentTime)
        );
        
        // Sắp xếp giảm dần theo thời gian (mới nhất lên đầu)
        rawPrices.sort((a, b) => getPriceTimestamp(b.updatedAt) - getPriceTimestamp(a.updatedAt));
        
        // Lọc trùng lặp, chỉ lấy bản ghi xuất hiện đầu tiên (mới nhất) của mặt hàng đó
        const latestPrices: FuelPrice[] = [];
        const seenNames = new Set<string>();
        
        for (const item of rawPrices) {
          if (!seenNames.has(item.name)) {
            seenNames.add(item.name);
            latestPrices.push(item);
          }
        }
        return latestPrices;
      };

      // Dữ liệu mới nhất của ngày đang chọn
      const currentDayPrices = getLatestPricesForDate(selectedDate);
      
      // Dữ liệu mới nhất của ngày liền trước (để so sánh)
      const currentIndex = availableDates.indexOf(selectedDate);
      const previousDate = availableDates[currentIndex + 1]; 
      const previousDayPrices = previousDate ? getLatestPricesForDate(previousDate) : [];

      // Tính toán chênh lệch
      const enrichedPrices = currentDayPrices.map(current => {
         const prev = previousDayPrices.find(p => p.name === current.name);
         
         const change1 = prev ? current.priceArea1 - prev.priceArea1 : (current.changeArea1 || 0);
         const change2 = prev ? current.priceArea2 - prev.priceArea2 : (current.changeArea2 || 0);

         return { ...current, computedChangeA1: change1, computedChangeA2: change2 };
      });

      setFilteredPrices(enrichedPrices);
    }
  }, [selectedDate, allPrices, availableDates, currentTime]);

  // 3. THUẬT TOÁN GỘP NHÓM & ÉP BUỘC THỨ TỰ (XĂNG TRƯỚC -> DẦU SAU)
  const groupedData = useMemo(() => {
      const groups: { category: string, items: any[] }[] = [];
      
      filteredPrices.forEach(item => {
          let cat = "KHÁC";
          let subName = item.name;
          const lowerName = item.name.toLowerCase();

          // Nhận diện nhóm dựa vào từ khoá
          if (lowerName.includes('xăng') || lowerName.includes('ron')) {
              cat = "XĂNG";
              subName = item.name.replace(/xăng\s*/i, '');
          } else if (lowerName.includes('điêzen') || lowerName.includes('diezen') || lowerName.includes('do ')) {
              cat = "DẦU\nĐiêzen";
              subName = item.name.replace(/dầu điêzen\s*/i, '').replace(/dầu diezen\s*/i, '');
          } else if (lowerName.includes('hỏa') || lowerName.includes('ko ')) {
              cat = "DẦU\nHỏa";
              subName = item.name.replace(/dầu hỏa\s*/i, '');
          } else if (lowerName.includes('mazut') || lowerName.includes('fo ')) {
              cat = "DẦU\nMazut";
              subName = item.name.replace(/dầu mazut\s*/i, '');
          }

          let existing = groups.find(g => g.category === cat);
          if (!existing) {
              existing = { category: cat, items: [] };
              groups.push(existing);
          }
          existing.items.push({ ...item, subName });
      });

      // BẢNG XẾP HẠNG ƯU TIÊN (Priority Order)
      const categoryOrder: Record<string, number> = {
        "XĂNG": 1,
        "DẦU\nĐiêzen": 2,
        "DẦU\nHỏa": 3,
        "DẦU\nMazut": 4,
        "KHÁC": 5
      };

      // Sắp xếp lại mảng groups dựa theo bảng thứ tự ở trên
      groups.sort((a, b) => {
        const orderA = categoryOrder[a.category] || 99; // Nếu không có trong danh sách thì tự động đẩy xuống cuối (số 99)
        const orderB = categoryOrder[b.category] || 99;
        return orderA - orderB;
      });

      return groups;
  }, [filteredPrices]);

  // Chỉ hiển thị ngày áp dụng để dữ liệu legacy không lộ chuỗi giờ GMT sai định dạng.
  const displayTimeInfo = filteredPrices.length > 0 ? filteredPrices[0].updatedAt : null;
  const displayDate = displayTimeInfo ? formatPriceDate(displayTimeInfo) : "...";

  // Hàm format hiển thị màu sắc cho +/-
  const renderChange = (val: number | undefined) => {
      if (val === undefined || val === 0) return <span className="text-[#002855]">0</span>;
      if (val > 0) return <span className="text-red-600 font-bold">+{val.toLocaleString('vi-VN')}</span>;
      // Số âm giữ nguyên màu xanh đen giống trong ảnh mẫu
      return <span className="text-[#002855] font-bold">{val.toLocaleString('vi-VN')}</span>; 
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pt-24 pb-12 font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* THANH ĐIỀU KHIỂN & TIÊU ĐỀ */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-2">
          <div>
            <h1 className="text-3xl font-bold text-[#002855] tracking-tight">
               Bảng giá xăng dầu
            </h1>
            {displayTimeInfo && (
              <p className="text-slate-600 mt-2 font-medium">
                Giá áp dụng ngày: <span className="text-blue-700 font-bold">{displayDate}</span>
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#002855]">Thời gian</span>
            <div className="relative">
              <select 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                disabled={loading || availableDates.length === 0}
                className="appearance-none bg-white border border-[#002855] text-[#002855] text-sm font-semibold rounded-full px-4 py-1.5 pr-8 outline-none cursor-pointer focus:ring-2 focus:ring-blue-200"
              >
                {availableDates.map((d, index) => {
                  return <option key={index} value={d}>{formatPriceDate(d)}</option>;
                })}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#002855]">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* BẢNG GIÁ THEO THIẾT KẾ ĐẶC THÙ */}
        <div className="bg-white overflow-x-auto shadow-sm border-2 border-[#1352a1] rounded-sm">
          {loading ? (
             <div className="flex justify-center items-center py-20 text-[#002855]">
               <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#002855] border-t-transparent mr-3"></div>
               Đang tải dữ liệu...
             </div>
          ) : (
            <table className="w-full text-sm text-left border-collapse min-w-[800px]">
              
              {/* HEADER 2 TẦNG CHUẨN XÁC */}
              <thead className="text-white bg-[#1352a1] text-center font-bold">
                <tr>
                  <th colSpan={2} rowSpan={2} className="px-4 py-3 border border-white align-middle uppercase tracking-wider w-[35%]">
                    MẶT HÀNG
                  </th>
                  <th colSpan={2} className="px-4 py-2 border border-white uppercase tracking-wider text-base">
                    VÙNG I
                  </th>
                  <th colSpan={2} className="px-4 py-2 border border-white uppercase tracking-wider text-base">
                    VÙNG II
                  </th>
              
                </tr>
                <tr>
                  <th className="px-4 py-2 border border-white italic font-medium w-[15%]">Giá mới</th>
                  <th className="px-4 py-2 border border-white w-[10%]">+/-</th>
                  <th className="px-4 py-2 border border-white italic font-medium w-[15%]">Giá mới</th>
                  <th className="px-4 py-2 border border-white w-[10%]">+/-</th>
                </tr>
              </thead>

              {/* PHẦN THÂN BẢNG ĐƯỢC GỘP NHÓM (ROWSPAN) */}
              <tbody className="bg-white">
                {groupedData.map((group, gIndex) => (
                    group.items.map((item, iIndex) => {
                        
                        return (
                            <tr key={item.id} className="hover:bg-blue-50/50 transition-colors">
                                
                                {/* Cột Nhóm lớn (XĂNG, DẦU...) - Chỉ in ở dòng đầu tiên của nhóm */}
                                {iIndex === 0 && (
                                    <td 
                                      rowSpan={group.items.length} 
                                      className="px-3 py-3 border border-[#8cb4e2] text-center font-extrabold text-[#1352a1] uppercase whitespace-pre-line bg-white align-middle text-base"
                                    >
                                        {group.category}
                                    </td>
                                )}

                                {/* Cột Tên chi tiết (RON 95, 0.05S...) */}
                                <td className="px-4 py-3 border border-[#8cb4e2] text-[#1352a1] font-extrabold bg-[#e6f0fa]">
                                    {item.subName}
                                </td>

                                {/* Vùng 1 - Giá mới */}
                                <td className="px-4 py-3 border border-[#8cb4e2] text-right text-black font-extrabold text-[15px]">
                                    {item.priceArea1?.toLocaleString('vi-VN')}
                                </td>
                                {/* Vùng 1 - +/- */}
                                <td className="px-3 py-3 border border-[#8cb4e2] text-center bg-white">
                                    {renderChange(item.computedChangeA1)}
                                </td>

                                {/* Vùng 2 - Giá mới */}
                                <td className="px-4 py-3 border border-[#8cb4e2] text-right text-black font-extrabold text-[15px]">
                                    {item.priceArea2?.toLocaleString('vi-VN')}
                                </td>
                                {/* Vùng 2 - +/- */}
                                <td className="px-3 py-3 border border-[#8cb4e2] text-center bg-white">
                                    {renderChange(item.computedChangeA2)}
                                </td>

                            
                            </tr>
                        );
                    })
                ))}
              </tbody>

            </table>
          )}
        </div>

        <div className="text-center pt-2">
          <p className="text-sm text-slate-600 italic font-medium">
            (Giá trên đã bao gồm thuế GTGT và thuế môi trường)
          </p>
        </div>

      </div>
    </div>
  );
}
