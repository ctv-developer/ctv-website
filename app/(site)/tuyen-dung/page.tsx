"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Briefcase, ArrowRight, Calendar } from "lucide-react";

// Import Hook đã tạo ở bước trước (đảm bảo đường dẫn import đúng với project của bạn)
import { useRecruitments } from "@/hooks/use-recruitments";

export default function RecruitmentPage() {
  // 1. Gọi Hook để lấy dữ liệu. Mọi logic gọi API (fetch) giờ nằm gọn trong Hook này.
  const { recruitments, loading } = useRecruitments();
  
  // 2. State lưu giá trị nhập vào bộ lọc
  const [keyword, setKeyword] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");

  // 3. State lưu giá trị bộ lọc ĐÃ ĐƯỢC ÁP DỤNG (khi người dùng bấm nút "Tìm việc")
  // Việc này giúp danh sách không bị lọc ngay lập tức khi đang gõ phím.
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [appliedLocation, setAppliedLocation] = useState("all");

  // Xử lý sự kiện bấm nút lọc
  const handleFilter = () => {
    setAppliedKeyword(keyword);
    setAppliedLocation(locationFilter);
  };

  // 4. Lọc dữ liệu dựa trên giá trị applied (Derived state)
  // Cách này tối ưu hơn việc lưu filteredJobs vào một useState khác và phải cập nhật bằng useEffect
  const filteredJobs = recruitments.filter(job => {
    const matchKeyword = job.title.toLowerCase().includes(appliedKeyword.toLowerCase());
    const matchLocation = appliedLocation === "all" || job.location.includes(appliedLocation);
    return matchKeyword && matchLocation;
  });

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      {/* --- HEADER TÌM KIẾM --- */}
      <div className="bg-blue-900 py-16 px-6 relative overflow-hidden">
        {/* Vòng tròn trang trí (Decorative Circles) */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2"/>
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3"/>
        
        <div className="max-w-4xl mx-auto text-center text-white relative z-10">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">Gia nhập đội ngũ CTV</h1>
          <p className="text-blue-100 mb-8 text-lg">Tìm kiếm cơ hội nghề nghiệp phù hợp và phát triển cùng chúng tôi</p>
          
          <div className="bg-white p-2 rounded-xl shadow-xl flex flex-col md:flex-row gap-2">
             <div className="flex-1 relative">
                <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5"/>
                <Input 
                    placeholder="Nhập vị trí bạn muốn ứng tuyển..." 
                    className="pl-12 border-none shadow-none text-black h-12 text-base"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                />
             </div>
             <div className="md:w-56 border-l pl-2">
                <select 
                    className="w-full h-12 px-3 rounded-md text-gray-700 outline-none bg-transparent cursor-pointer font-medium"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                >
                    <option value="all">Tất cả địa điểm</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                    <option value="Nghệ An">Nghệ An</option>
                </select>
             </div>
             <Button onClick={handleFilter} className="h-12 px-8 bg-blue-600 hover:bg-blue-700 font-bold text-base rounded-lg transition-all shadow-md hover:shadow-lg">
                Tìm việc
             </Button>
          </div>
        </div>
      </div>

      {/* --- DANH SÁCH VIỆC LÀM --- */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-gray-800 border-l-4 border-blue-600 pl-3">Vị trí đang tuyển</h2>
            <span className="text-gray-500 text-sm">
                {/* Đổi chữ hiển thị trong lúc chờ dữ liệu */}
                {loading ? "Đang tải..." : `${filteredJobs.length} công việc`}
            </span>
        </div>

        {/* Trạng thái Loading (Tùy chọn hiển thị vòng xoay nếu cần) */}
        {loading && (
            <div className="text-center py-10">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500 mt-4">Đang tìm kiếm việc làm...</p>
            </div>
        )}

        {/* Chỉ hiển thị danh sách khi đã tải xong (loading = false) */}
        {!loading && (
            <div className="grid gap-5">
                {filteredJobs.length > 0 ? filteredJobs.map(job => (
                    <Link key={job.id} href={`/tuyen-dung/${job.slug}`}>
                        <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer border hover:border-blue-500 group">
                            <CardContent className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-700 mb-3 transition-colors">
                                        {job.title}
                                    </h3>
                                    <div className="flex flex-wrap gap-y-2 gap-x-6 text-sm text-gray-500">
                                        <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded text-gray-600 font-medium"> 
                                            {job.salary} VNĐ
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <MapPin size={15}/> {job.location}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Calendar size={15}/> Hạn: {new Date(job.deadline).toLocaleDateString('vi-VN')}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                     <span className="text-sm font-semibold text-blue-600 group-hover:translate-x-1 transition-transform hidden md:block">Xem chi tiết</span>
                                     <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                                        <ArrowRight size={20}/>
                                     </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                )) : (
                    // Trạng thái Trống (Không tìm thấy)
                    <div className="text-center py-16 bg-white rounded-xl border border-dashed">
                        <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3"/>
                        <p className="text-gray-500 text-lg">Không tìm thấy công việc phù hợp với bộ lọc của bạn.</p>
                        <Button 
                            variant="link" 
                            onClick={() => {
                                setKeyword(""); 
                                setLocationFilter("all"); 
                                setAppliedKeyword(""); 
                                setAppliedLocation("all");
                            }} 
                            className="text-blue-600"
                        >
                            Xóa bộ lọc
                        </Button>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
}