"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Target, Lightbulb, ShieldCheck, Layers, Loader2, Volume2, VolumeX, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useLocations } from "@/hooks/use-locations";
import StoreCarousel from "@/components/StoreCarousel"; 

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// --- TYPES ---
type BoardMember = {
  id: string;
  name: string;
  position: string;
  image: string;
  bio: string;
};

// Hàm trích xuất ID Video YouTube
function getYouTubeId(url: string | undefined) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export default function AboutPage() {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [aboutData, setAboutData] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  
  // Tab cho Ban lãnh đạo
  const [activeLeaderTab, setActiveLeaderTab] = useState<"HDQT" | "BTGD">("HDQT");
  
  // 🚀 THÊM: Tab và Dữ liệu cho Hệ thống phân phối
  const [activeDistTab, setActiveDistTab] = useState<"stores" | "agencies" | "warehouse">("stores");
  const { stores, agencies, warehouse } = useLocations();

  // Fetch dữ liệu từ API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [membersRes, aboutRes] = await Promise.all([
          fetch(`${API_URL}/public/board-members`, { headers: { "ngrok-skip-browser-warning": "true" } }),
          fetch(`${API_URL}/public/about`, { headers: { "ngrok-skip-browser-warning": "true" } })
        ]);

        if (membersRes.ok) setMembers(await membersRes.json());
        if (aboutRes.ok) setAboutData(await aboutRes.json());
      } catch (error) {
        console.error("Lỗi tải dữ liệu About:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Lấy dữ liệu với Fallback mặc định
  const {
      mainTitle = "Công ty cổ phần thương mại và dịch vụ CTV",
      aboutSubtitle = "Về chúng tôi",
      aboutTitle = "Hơn 12 năm khẳng định vị thế thương hiệu",
      introText = "Công ty Cổ phần Thương mại và Dịch vụ CTV được thành lập với sứ mệnh cung cấp các giải pháp năng lượng tối ưu. Chúng tôi tự hào sở hữu hệ thống kho bãi hiện đại, đội ngũ vận tải chuyên nghiệp và mạng lưới phân phối rộng khắp Việt Nam.",
      mainImg = "/ctvimg/1.jpg",
      bannerImg = "/ctvimg/2.jpg",
      youtubeLink = "",
      expYears = "12",
      storesCount = "50+",
      partnersCount = "100+",
      visionText = "Số 1 về chất lượng dịch vụ trong kinh doanh hóa dầu (trục chính là xăng dầu & nhớt) và kinh doanh môi giới bất đông sản & vận tải.",
      missionText = "Cung cấp các sản phẩm và dịch vụ đáp ứng nhu cầu và thỏa mãn sự mong đợi của khách hàng một cách tốt nhất.",
      ambitionText = "Đưa CTV vươn mình trở thành thương hiệu năng lượng và dịch vụ hàng đầu tại Việt Nam.",
      orgDepartments = ["Phòng Tài Chính", "Phòng Kinh Doanh", "Phòng Hành Chính", "Phòng Kỹ Thuật", "Phòng Vận Tải"],
      orgChartType = "image",
      orgChartImg = ""
  } = aboutData;

  const videoId = getYouTubeId(youtubeLink);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen font-sans">
      
      {/* HEADER VIDEO BACKGROUND */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-slate-900 pt-[60px] md:pt-[80px]">
  
        {/* Lớp Video/Ảnh Nền */}
        <div className="absolute inset-0 z-0 opacity-60 pointer-events-none">
            {videoId ? (
                <iframe 
                    className="absolute top-1/2 left-1/2 w-[100vw] h-[56.25vw] min-h-screen min-w-[177.77vh] -translate-x-1/2 -translate-y-1/2 object-cover"
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0`} 
                    allow="autoplay; encrypted-media"
                ></iframe>
            ) : (
                <img src={bannerImg} alt="Background" className="w-full h-full object-cover" />
            )}
        </div>

        {/* NÚT BẬT/TẮT ÂM THANH */}
        {videoId && (
            <button
                onClick={() => setIsMuted(!isMuted)}
                className="absolute bottom-8 right-6 md:bottom-12 md:right-12 z-20 p-3 md:p-4 bg-black/40 hover:bg-black/70 rounded-full text-white backdrop-blur-md transition-all border border-white/20 shadow-xl group"
                aria-label="Toggle Sound"
            >
                {isMuted ? (
                    <VolumeX className="w-6 h-6 md:w-7 md:h-7 group-hover:scale-110 transition-transform" />
                ) : (
                    <Volume2 className="w-6 h-6 md:w-7 md:h-7 group-hover:scale-110 transition-transform text-blue-400" />
                )}
            </button>
        )}

        {/* Nội dung chữ ở giữa */}
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-extrabold mb-4 md:mb-6 tracking-tight uppercase drop-shadow-lg"
          >
            {mainTitle}
          </motion.h1>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.2 }}
            className="w-16 md:w-24 h-1 md:h-1.5 bg-blue-500 mx-auto rounded-full"
          ></motion.div>
        </div>
      </section>

      {/* TỔNG QUAN & SỐ LIỆU */}
      <section className="py-12 md:py-24 bg-slate-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-10 md:gap-16 items-center mb-16 md:mb-20">
            <div className="order-2 lg:order-1">
              <h4 className="text-blue-600 font-bold uppercase tracking-widest mb-2 text-sm md:text-base">{aboutSubtitle}</h4>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 md:mb-6 leading-tight whitespace-pre-line">{aboutTitle}</h2>
              <p className="text-slate-600 text-base md:text-lg leading-relaxed mb-6 text-justify whitespace-pre-line">
                {introText}
              </p>
              
              {/* SỐ LIỆU ĐỘNG */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-8 mt-6 md:mt-8 border-t border-slate-200 pt-6 md:pt-8 text-center sm:text-left">
                <div>
                  <span className="block text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#e31837] mb-1">{storesCount}</span>
                  <span className="text-slate-500 font-medium text-xs sm:text-sm">Cửa hàng và Đại lí</span>
                </div>
                <div>
                  <span className="block text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#e31837] mb-1">{partnersCount}</span>
                  <span className="text-slate-500 font-medium text-xs sm:text-sm">Đối tác</span>
                </div>
                <div>
                  <span className="block text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#e31837] mb-1">{expYears}</span>
                  <span className="text-slate-500 font-medium text-xs sm:text-sm">Năm kinh nghiệm</span>
                </div>
              </div>
            </div>

            <div className="relative order-1 lg:order-2 w-full max-w-[500px] mx-auto lg:max-w-none">
               <div className="absolute -top-4 -right-4 w-24 md:w-32 h-24 md:h-32 bg-red-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob hidden sm:block"></div>
               <div className="absolute -bottom-8 -left-4 w-24 md:w-32 h-24 md:h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000 hidden sm:block"></div>
               <img src={mainImg} className="relative rounded-2xl shadow-xl md:shadow-2xl w-full object-cover h-[300px] sm:h-[400px] md:h-[500px]" alt="About us" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <ValueCard icon={<Target className="w-8 h-8 md:w-10 md:h-10 text-white" />} title="Tầm Nhìn" desc={visionText} color="bg-blue-600" />
            <ValueCard icon={<Lightbulb className="w-8 h-8 md:w-10 md:h-10 text-white" />} title="Sứ Mệnh" desc={missionText} color="bg-red-500" />
            <ValueCard icon={<ShieldCheck className="w-8 h-8 md:w-10 md:h-10 text-slate-800" />} title="Hoài bão" desc={ambitionText} color="bg-white border-2 border-slate-100" />
          </div>
        </div>
      </section>

      {/* SƠ ĐỒ TỔ CHỨC */}
      <section className="py-16 md:py-24 bg-white overflow-hidden border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
           <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8 md:mb-12 flex items-center justify-center gap-2 md:gap-3">
             <Layers className="text-blue-600 w-6 h-6 md:w-8 md:h-8"/> Sơ đồ tổ chức
           </h2>
           
           {orgChartType === 'image' && orgChartImg ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="flex justify-center w-full"
              >
                  <img 
                    src={orgChartImg} 
                    alt="Sơ đồ tổ chức công ty" 
                    className="max-w-full lg:max-w-5xl h-auto rounded-2xl shadow-lg border border-slate-200"
                  />
              </motion.div>
           ) : (
              <div className="flex flex-col items-center">
                <div className="bg-blue-900 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl shadow-lg font-bold text-base md:text-xl mb-6 md:mb-8 relative z-10 w-[90%] sm:w-64 max-w-[280px]">
                  Đại Hội Đồng Cổ Đông
                </div>
                <div className="h-6 md:h-8 w-0.5 bg-slate-300 mb-0"></div>
                
                <div className="bg-blue-700 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl shadow-md font-bold text-base md:text-lg mb-6 md:mb-8 relative z-10 w-[90%] sm:w-64 max-w-[280px]">
                  Hội Đồng Quản Trị
                </div>
                <div className="h-6 md:h-8 w-0.5 bg-slate-300"></div>
                
                <div className="bg-red-600 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl shadow-md font-bold text-base md:text-lg mb-0 relative z-10 w-[90%] sm:w-64 max-w-[280px]">
                  Ban Tổng Giám Đốc
                </div>

                {orgDepartments.length > 0 && (
                  <div className="w-full max-w-5xl mt-0 px-2">
                    <div className="w-0.5 h-6 md:h-8 bg-slate-300 mx-auto hidden sm:block"></div>

                    <div className="flex flex-col sm:flex-row justify-center sm:flex-wrap lg:flex-nowrap w-full mt-4 sm:mt-0 gap-3 sm:gap-0">
                        {orgDepartments.map((dept: string, i: number) => {
                            const isFirst = i === 0;
                            const isLast = i === orgDepartments.length - 1;
                            const isOnly = orgDepartments.length === 1;

                            return (
                               <div key={i} className="relative flex flex-col items-center w-full sm:w-auto flex-1 sm:px-2">
                                  {!isOnly && (
                                     <div className={`absolute top-0 h-[2px] bg-slate-300 hidden lg:block
                                         ${isFirst ? 'right-0 w-1/2' : isLast ? 'left-0 w-1/2' : 'w-full left-0'}
                                     `}></div>
                                  )}

                                  <div className="w-0.5 h-8 bg-slate-300 hidden lg:block"></div>

                                  <div className="w-full sm:w-auto h-full min-h-[60px] md:min-h-[80px]">
                                     <DeptBox name={dept} />
                                  </div>
                               </div>
                            );
                        })}
                    </div>
                  </div>
                )}
              </div>
           )}
        </div>
      </section>

      {/* BAN LÃNH ĐẠO CÓ THANH TRƯỢT */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 md:mb-12">
            <span className="text-blue-600 font-bold uppercase tracking-widest text-xs md:text-sm">Leadership</span>
          </div>

          <div className="flex justify-center mb-10 md:mb-14">
              <div className="flex gap-6 md:gap-16 border-b-2 border-slate-200 px-2 md:px-8">
                  <button 
                    onClick={() => setActiveLeaderTab("HDQT")}
                    className={`relative pb-4 text-base md:text-xl font-bold transition-colors duration-300 ${
                      activeLeaderTab === "HDQT" ? "text-blue-700" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    HĐQT
                    {activeLeaderTab === "HDQT" && (
                      <motion.div 
                        layoutId="activeTabIndicator" 
                        className="absolute bottom-[-2px] left-0 right-0 h-[3px] bg-blue-600 rounded-t-full"
                      />
                    )}
                  </button>

                  {/* <button 
                    onClick={() => setActiveLeaderTab("BTGD")}
                    className={`relative pb-4 text-base md:text-xl font-bold transition-colors duration-300 ${
                      activeLeaderTab === "BTGD" ? "text-blue-700" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Ban Tổng Giám đốc
                    {activeLeaderTab === "BTGD" && (
                      <motion.div 
                        layoutId="activeTabIndicator" 
                        className="absolute bottom-[-2px] left-0 right-0 h-[3px] bg-blue-600 rounded-t-full"
                      />
                    )}
                  </button> */}
              </div>
          </div>

          {members.length > 0 ? (
            <motion.div 
              key={activeLeaderTab} 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-wrap justify-center gap-6 md:gap-8"
            >
              {members
                .filter(member => {
                    const positionLower = member.position?.toLowerCase() || "";
                    if (activeLeaderTab === "HDQT") {
                        return !positionLower.includes("giám đốc");
                    } else {
                        return positionLower.includes("giám đốc");
                    }
                })
                .map((member) => (
                <div 
                  key={member.id} 
                  className="w-full max-w-[320px] sm:w-[280px] lg:w-[300px] xl:w-[285px] flex-none group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 flex flex-col mx-auto sm:mx-0"
                >
                  <div className="relative h-64 md:h-80 overflow-hidden bg-slate-100 shrink-0">
                    <img 
                      src={member.image || "https://placehold.co/400x500?text=Avatar"} 
                      alt={member.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => (e.currentTarget.src = "https://placehold.co/400x500?text=Avatar")}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 via-blue-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4 md:p-6">
                      <p className="text-white text-xs md:text-sm line-clamp-4">{member.bio}</p>
                    </div>
                  </div>
                  
                  <div className="p-4 md:p-6 text-center flex-1 flex flex-col justify-start">
                    <h3 className="text-lg md:text-xl font-bold text-slate-900 line-clamp-2">
                      {member.name}
                    </h3>
                    <p className="text-red-600 font-bold text-xs md:text-sm mt-2 uppercase tracking-wide">
                      {member.position}
                    </p>
                  </div>
                  
                </div>
              ))}
              
              {members.filter(member => activeLeaderTab === "HDQT" ? !(member.position?.toLowerCase() || "").includes("giám đốc") : (member.position?.toLowerCase() || "").includes("giám đốc")).length === 0 && (
                 <div className="w-full text-center text-slate-500 italic py-10 bg-white rounded-xl border border-dashed border-slate-200">
                    Chưa có nhân sự nào trong nhóm này.
                 </div>
              )}
            </motion.div>
          ) : (
            <div className="text-center text-slate-500 italic py-10">Đang cập nhật danh sách ban lãnh đạo...</div>
          )}
        </div>
      </section>

      {/* 🚀 THÊM MỚI: HỆ THỐNG PHÂN PHỐI CÓ THANH TRƯỢT */}
      <section className="bg-white py-16 md:py-24 overflow-hidden border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-2 text-slate-900">Hệ thống phân phối</h2>
              <p className="text-gray-500 text-sm md:text-base">Mạng lưới phân phối rộng khắp của CTV trên toàn quốc</p>
            </div>
            <Link href="/he-thong-cua-hang" className="inline-flex text-blue-600 font-bold hover:text-blue-800 items-center gap-1 group bg-blue-50 px-5 py-2.5 rounded-full transition-colors hover:bg-blue-100">
              <span>Xem trên bản đồ lớn</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform"/>
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Thanh trượt chọn Tab */}
          <div className="flex justify-center mb-10 md:mb-14">
              <div className="flex flex-wrap justify-center gap-4 sm:gap-8 md:gap-16 border-b-2 border-slate-200 px-2 md:px-8">
                  <button 
                    onClick={() => setActiveDistTab("stores")}
                    className={`relative pb-4 text-sm sm:text-base md:text-xl font-bold transition-colors duration-300 ${
                      activeDistTab === "stores" ? "text-blue-700" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Cửa hàng
                    {activeDistTab === "stores" && (
                      <motion.div 
                        layoutId="distTabIndicator" 
                        className="absolute bottom-[-2px] left-0 right-0 h-[3px] bg-blue-600 rounded-t-full"
                      />
                    )}
                  </button>

                  <button 
                    onClick={() => setActiveDistTab("agencies")}
                    className={`relative pb-4 text-sm sm:text-base md:text-xl font-bold transition-colors duration-300 ${
                      activeDistTab === "agencies" ? "text-blue-700" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Đại lý ủy quyền
                    {activeDistTab === "agencies" && (
                      <motion.div 
                        layoutId="distTabIndicator" 
                        className="absolute bottom-[-2px] left-0 right-0 h-[3px] bg-blue-600 rounded-t-full"
                      />
                    )}
                  </button>

                  <button 
                    onClick={() => setActiveDistTab("warehouse")}
                    className={`relative pb-4 text-sm sm:text-base md:text-xl font-bold transition-colors duration-300 ${
                      activeDistTab === "warehouse" ? "text-blue-700" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Kho hàng
                    {activeDistTab === "warehouse" && (
                      <motion.div 
                        layoutId="distTabIndicator" 
                        className="absolute bottom-[-2px] left-0 right-0 h-[3px] bg-blue-600 rounded-t-full"
                      />
                    )}
                  </button>
              </div>
          </div>

          {/* Nội dung Carousel */}
          <motion.div 
            key={activeDistTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <StoreCarousel 
              locations={
                activeDistTab === "stores" ? stores : 
                activeDistTab === "agencies" ? agencies : 
                warehouse
              } 
            />
          </motion.div>
        </div>
      </section>

    </div>
  );
}

function ValueCard({ icon, title, desc, color }: { icon: any, title: string, desc: string, color: string }) {
  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-md border border-slate-100 hover:-translate-y-1 transition-transform duration-300">
      <div className={`w-12 h-12 md:w-16 md:h-16 ${color} rounded-xl flex items-center justify-center mb-4 md:mb-6 shadow-sm`}>
        {icon}
      </div>
      <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2 md:mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">
        {desc}
      </p>
    </div>
  );
}

function DeptBox({ name }: { name: string }) {
  return (
    <div className="bg-white border-2 border-slate-200 text-slate-700 font-bold py-3 px-2 md:py-4 md:px-2 rounded-xl shadow-sm text-xs md:text-sm hover:border-blue-500 hover:text-blue-600 transition-colors cursor-default text-center h-full flex items-center justify-center whitespace-normal leading-tight">
      {name}
    </div>
  );
}