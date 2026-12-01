"use client";

import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input"; 
import { Button } from "@/components/ui/button"; 
import { MapPin, Phone, Loader2, Search, Navigation } from "lucide-react";
import { useLocations, Location } from "@/hooks/use-locations"; 
import LocationCard from "@/components/LocationCard";

// --- Component Chính ---
export default function StoreSystemPage() {
  const { headquarters, stores, agencies, warehouse,loading } = useLocations();

  const [keyword, setKeyword] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");

  const filterLocations = (list: Location[]) => {
      return list.filter(item => {
          const searchLower = keyword.toLowerCase();
          const matchKeyword = item.name.toLowerCase().includes(searchLower) || 
                               item.address.toLowerCase().includes(searchLower);
          
          const matchLocation = locationFilter === 'all' || item.address.includes(locationFilter);

          return matchKeyword && matchLocation;
      });
  };

  const filteredStores = useMemo(() => filterLocations(stores), [stores, keyword, locationFilter]);
  const filteredAgencies = useMemo(() => filterLocations(agencies), [agencies, keyword, locationFilter]);
const filteredWarehouse = useMemo(() => filterLocations(warehouse), [warehouse, keyword, locationFilter]);
  if(loading) return (
      <div className="min-h-[60vh] flex items-center justify-center pt-20">
          <Loader2 className="animate-spin w-10 h-10 text-blue-600"/>
      </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen pt-20 pb-24">
        
        {/* PHẦN 1: BANNER TÌM KIẾM */}
        <div className="bg-blue-900 py-16 px-4 mb-16 relative overflow-hidden shadow-lg">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"/>
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3 pointer-events-none"/>

            <div className="max-w-5xl mx-auto text-center relative z-10">
                <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Hệ thống Phân phối Toàn quốc</h1>
                <p className="text-blue-100 mb-10 text-lg">Tìm kiếm cửa hàng, đại lý gần bạn nhất</p>

                <div className="bg-white p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2 max-w-4xl mx-auto">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-4 text-gray-400 w-5 h-5"/>
                        <Input 
                            placeholder="Nhập tên cửa hàng, địa chỉ, đường phố..." 
                            className="pl-12 border-none shadow-none text-black h-14 text-base focus-visible:ring-0"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </div>
                    <div className="md:w-64 border-t md:border-t-0 md:border-l border-gray-100">
                        <select 
                            className="w-full h-14 px-4 rounded-xl text-gray-700 outline-none bg-transparent cursor-pointer font-medium hover:bg-gray-50 transition-colors"
                            value={locationFilter}
                            onChange={(e) => setLocationFilter(e.target.value)}
                        >
                            <option value="all">Tất cả khu vực</option>
                            <option value="Hà Nội">Hà Nội</option>
                            <option value="Hồ Chí Minh">TP. Hồ Chí Minh</option>
                            <option value="Đà Nẵng">Đà Nẵng</option>
                            <option value="Nghệ An">Nghệ An</option>
                        </select>
                    </div>
                    <Button className="h-14 px-8 bg-blue-600 hover:bg-blue-700 font-bold text-base rounded-xl transition-all shadow-md">
                        Tìm kiếm
                    </Button>
                </div>
            </div>
        </div>
        
        {/* PHẦN 2: BẢN ĐỒ TỔNG (TRỤ SỞ) */}
        {headquarters.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-20">
                 <div className="bg-white p-4 md:p-6 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-red-100 text-red-600 rounded-xl">
                            <MapPin className="w-6 h-6"/>
                        </div>
                        <div>
                            <h2 className="text-2xl font-extrabold text-gray-900">Trụ sở chính CTV</h2>
                            <p className="text-sm text-gray-500 mt-1">{headquarters[0].address}</p>
                        </div>
                    </div>
                    
                    {headquarters[0].mapEmbedCode ? (
                        <div className="w-full h-[450px] bg-gray-200 rounded-2xl overflow-hidden relative shadow-inner">
                             <iframe 
                                src={headquarters[0].mapEmbedCode}
                                width="100%" height="100%" style={{ border: 0 }} 
                                allowFullScreen loading="lazy"
                                title="Bản đồ tổng quát"
                            ></iframe>
                        </div>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-2xl text-gray-400 border-2 border-dashed">
                            <span className="font-medium">Đang cập nhật bản đồ trụ sở...</span>
                        </div>
                    )}
                 </div>
            </section>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
            
            {/* PHẦN 3: HỆ THỐNG CỬA HÀNG (CHI NHÁNH) */}
            <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="text-3xl font-extrabold text-gray-900">Cửa hàng trực thuộc</h2>
                            <p className="text-gray-500 text-sm mt-1">Các điểm bán lẻ xăng dầu do CTV trực tiếp quản lý</p>
                        </div>
                    </div>
                    <BadgeCount count={filteredStores.length} />
                </div>

                {filteredStores.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredStores.map(loc => (
                            <LocationCard key={loc.id} loc={loc} />
                        ))}
                    </div>
                ) : (
                    <EmptyState type="cửa hàng" />
                )}
            </section>

            {/* PHẦN 4: ĐẠI LÝ ỦY QUYỀN */}
            <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="text-3xl font-extrabold text-gray-900">Đại lý ủy quyền</h2>
                            <p className="text-gray-500 text-sm mt-1">Hệ thống mạng lưới đối tác nhượng quyền của CTV</p>
                        </div>
                    </div>
                    <BadgeCount count={filteredAgencies.length} />
                </div>

                {filteredAgencies.length > 0 ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredAgencies.map(loc => (
                            <LocationCard key={loc.id} loc={loc} />
                        ))}
                    </div>
                ) : (
                    <EmptyState type="đại lý" />
                )}
            </section>
            
      {/* PHẦN 5: KHO HÀNG */}
            <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="text-3xl font-extrabold text-gray-900">Kho hàng </h2>
                            <p className="text-gray-500 text-sm mt-1">Hệ thống kho chứa nhiên liệu</p>
                        </div>
                    </div>
                    <BadgeCount count={filteredWarehouse.length} />
                </div>

                {filteredWarehouse.length > 0 ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredWarehouse.map(loc => (
                            <LocationCard key={loc.id} loc={loc} />
                        ))}
                    </div>
                ) : (
                    <EmptyState type="kho hàng" />
                )}
            </section>
        </div>
    </div>
  );
}

// --- Component phụ cho UI gọn gàng hơn ---
const BadgeCount = ({ count }: { count: number }) => (
    <span className="inline-flex items-center justify-center px-4 py-2 text-sm font-bold text-gray-700 bg-white rounded-full border shadow-sm shrink-0">
        <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
        {count} địa điểm
    </span>
);

const EmptyState = ({ type }: { type: string }) => (
    <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
        <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 font-medium text-lg">Không tìm thấy {type} nào phù hợp.</p>
        <p className="text-gray-400 text-sm mt-1">Thử thay đổi từ khóa hoặc khu vực tìm kiếm.</p>
    </div>
);