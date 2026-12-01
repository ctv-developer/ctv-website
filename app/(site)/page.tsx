"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, ChevronRight, ChevronLeft, MapPin, Briefcase, Navigation, Phone } from "lucide-react"; 
import Banner from "@/components/slider/Banner";
import { useLocations, Location } from "@/hooks/use-locations"; 

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// --- DỮ LIỆU CẤU HÌNH MẶC ĐỊNH ---
const DEFAULT_CONFIG = {
  sections: [
    { id: "intro", label: "Giới thiệu", visible: true },
    { id: "services", label: "Lĩnh vực hoạt động", visible: true },
    { id: "distribution", label: "Hệ thống phân phối", visible: true },
    { id: "news", label: "Tin tức", visible: true },
    { id: "recruitment", label: "Tuyển dụng", visible: true },
    { id: "partners", label: "Đối tác", visible: true },
  ],
  images: {
    introImage: "",
  },
  colors: {
    headingColor: "#1e3a8a", 
    highlightColor: "#e31837", // Màu đỏ chuẩn
  },
};

// --- TYPES ---
type Post = {
  id: string;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  createdAt: string;
  tagIds: string[];
};

type Recruitment = {
  id: string;
  title: string;
  slug: string;
  salary: string;
  location: string;
  deadline: string;
  createdAt: string;
};

type ConfigItem = {
  key: string;
  value: string;
};

export type Partner = {
  id: string;
  name: string;
  logoUrl: string;
  link?: string;
};

// THÊM TYPE CHO SERVICE
type ServiceItem = {
  id: string;
  name: string;
  slug: string;
  thumbnail: string;
  bannerUrl?: string;
};

function getYouTubeId(url: string | undefined) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

function getExcerpt(htmlContent: string, maxLength: number = 150) {
  if (!htmlContent) return "";
  const plainText = htmlContent.replace(/<[^>]+>/g, '');
  return plainText.length > maxLength ? plainText.substring(0, maxLength) + "..." : plainText;
}

// --- API FETCHERS ---
async function getPostsByTagSlug(tagSlug: string): Promise<Post[]> {
  if (!API_URL) return [];
  try {
    const res = await fetch(`${API_URL}/public/posts/tag/${tagSlug}`, { 
      next: { revalidate: 60 },
      headers: { "ngrok-skip-browser-warning": "true" }
    });
    if (!res.ok) return [];
    const posts: Post[] = await res.json();
    return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) { return []; }
}

async function getRecruitments(): Promise<Recruitment[]> {
  if (!API_URL) return [];
  try {
    const res = await fetch(`${API_URL}/public/recruitments`, { 
      next: { revalidate: 60 },
      headers: { "ngrok-skip-browser-warning": "true" }
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) { return []; }
}

async function getSiteConfigs(): Promise<ConfigItem[]> {
  if (!API_URL) return [];
  try {
    const res = await fetch(`${API_URL}/public/configs`, { 
      next: { revalidate: 60 },
      headers: { "ngrok-skip-browser-warning": "true" }
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) { return []; }
}

async function getPartners(): Promise<Partner[]> {
  if (!API_URL) return [];
  try {
    const res = await fetch(`${API_URL}/public/partners`, { 
      next: { revalidate: 60 },
      headers: { "ngrok-skip-browser-warning": "true" }
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) { return []; }
}

// HÀM FETCH MỚI: LẤY DANH SÁCH LĨNH VỰC HOẠT ĐỘNG
async function getServicesList(): Promise<ServiceItem[]> {
  if (!API_URL) return [];
  try {
      const headers = { "ngrok-skip-browser-warning": "true" };
      const [tagsRes, servicesRes] = await Promise.all([
          fetch(`${API_URL}/public/navbar-tags`, { headers }),
          fetch(`${API_URL}/public/services`, { headers }) 
      ]);
      
      if (tagsRes.ok && servicesRes.ok) {
          const tagsTree = await tagsRes.json();
          const allServices = await servicesRes.json();
          const parentTag = tagsTree.find((t: any) => t.slug === 'linh-vuc-hoat-dong' || t.slug === 'services');
          
          if (parentTag && parentTag.children) {
              return parentTag.children.map((child: any) => {
                  const service = allServices.find((s: any) => s.slug === child.slug);
                  return {
                      id: child.id,
                      name: service?.name || child.name, 
                      slug: child.slug,  
                      thumbnail: service?.thumbnail || "https://placehold.co/600x400?text=No+Image",
                      bannerUrl: service?.banner || "" 
                  };
              });
          }
      }
      return [];
  } catch (error) { return []; }
}

// --- MAIN COMPONENT ---
export default function HomePage() {
  const { stores } = useLocations();

  const [newsPosts, setNewsPosts] = useState<Post[]>([]);
  const [recruitmentPosts, setRecruitmentPosts] = useState<Recruitment[]>([]);
  const [siteConfigs, setSiteConfigs] = useState<ConfigItem[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]); 
  
  const [dynamicConfig, setDynamicConfig] = useState(DEFAULT_CONFIG);

  useEffect(() => {
    Promise.all([
      getPostsByTagSlug("tin-tuc"),    
      getRecruitments(),
      getSiteConfigs(),
      getPartners(),
      getServicesList() // Lấy lĩnh vực
    ]).then(([news, recs, configs, parts, srvs]) => {
      setNewsPosts(news);
      setRecruitmentPosts(recs);
      setSiteConfigs(configs);
      setPartners(parts);
      setServices(srvs);

      // Tích hợp lấy cấu hình từ Database
      const layoutConfig = configs.find(c => c.key === "home_page_layout");
      if (layoutConfig && layoutConfig.value) {
        try {
          const parsedConfig = JSON.parse(layoutConfig.value);
          setDynamicConfig({ ...DEFAULT_CONFIG, ...parsedConfig });
        } catch (error) {
          console.error("Lỗi khi đọc cấu hình giao diện:", error);
        }
      }
    });
  }, []);

  const spotlightPost = newsPosts.length > 0 ? newsPosts[0] : null;
  const otherNews = newsPosts.length > 0 ? newsPosts.slice(1, 6) : [];
  const videoUrl = siteConfigs.find(c => c.key === "video_link")?.value || siteConfigs.find(c => c.key === "youtube_link")?.value;
  const videoId = getYouTubeId(videoUrl);


  const renderIntro = () => (
    <section className="bg-white py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="relative w-full aspect-video md:aspect-[4/3] md:max-h-[400px]">
            <div className="absolute -inset-3 bg-gradient-to-tr from-blue-100 to-blue-50 rounded-3xl -z-10 transform rotate-2"></div>
            <div className="relative w-full h-full bg-gray-100 rounded-3xl shadow-lg overflow-hidden border-4 border-white">
              {videoId ? (
                  <iframe className="w-full h-full" src={`https://www.youtube.com/embed/${videoId}?rel=0`} title="Giới thiệu CTV" allowFullScreen></iframe>
              ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={dynamicConfig.images.introImage} alt="" className="object-cover w-full h-full hover:scale-105 transition-transform duration-700"/>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <div className="inline-block px-4 py-1 bg-blue-50 text-blue-600 font-bold uppercase tracking-wider text-xs rounded-full w-fit mb-3">Về chúng tôi</div>
            
            <h2 className="text-3xl md:text-4xl font-extrabold mb-5 leading-tight" style={{ color: dynamicConfig.colors.headingColor }}>
              Giới thiệu về <span style={{ color: dynamicConfig.colors.highlightColor }}>CTV</span>
            </h2>
            
            <p className="text-gray-600 leading-relaxed mb-6 text-base md:text-lg">CÔNG TY CỔ PHẦN THƯƠNG MẠI VÀ DỊCH VỤ CTV được thành lập ngày 06 tháng 12 năm 2012. Trải qua quá trình hình thành và phát triển, chúng tôi luôn cam kết mang lại những giá trị bền vững cho khách hàng và đối tác.</p>
            <Link href="/gioi-thieu-chung" className="w-fit">
              <Button className="bg-blue-700 hover:bg-blue-800 hover:-translate-y-0.5 shadow hover:shadow-lg text-white rounded-full px-6 py-5 text-sm font-semibold transition-all duration-300 group">
                Khám phá thêm <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform"/>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );

  const renderServices = () => (
    <section className="bg-slate-50 py-12 md:py-16 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3" style={{ color: dynamicConfig.colors.headingColor }}>Lĩnh vực hoạt động</h2>
          <div className="w-20 h-1.5 mx-auto rounded-full" style={{ backgroundColor: dynamicConfig.colors.highlightColor }}></div>
        </div>
        
        {services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 md:gap-y-16">
            {services.map((srv) => (
               <ServiceCard key={srv.id} data={srv} highlightColor={dynamicConfig.colors.highlightColor} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-xl">
            Đang tải dữ liệu lĩnh vực hoạt động...
          </div>
        )}
      </div>
    </section>
  );

  const renderDistribution = () => (
    <section className="bg-white py-12 md:py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200 pb-3">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-1" style={{ color: dynamicConfig.colors.headingColor }}>Hệ thống phân phối</h2>
            <p className="text-gray-500 text-sm md:text-base mt-1">Cửa hàng trực thuộc do CTV trực tiếp quản lý</p>
          </div>
          <Link href="/he-thong-cua-hang" className="inline-flex text-blue-600 font-bold hover:text-blue-800 items-center gap-1 group bg-blue-50 px-4 py-2 rounded-full sm:bg-transparent sm:p-0">
            <span className="sm:hidden">Bản đồ</span>
            <span className="hidden sm:inline">Xem bản đồ lớn</span> 
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform"/>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mb-8">
          <StoreCarousel locations={stores} />
      </div>
    </section>
  );

  const renderNews = () => (
    <section className="bg-slate-50 py-12 md:py-16 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-8 flex justify-between items-center border-b border-gray-300 pb-3">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight" style={{ color: dynamicConfig.colors.headingColor }}>Tin tức & Sự kiện</h2>
          <Link href="/tin-tuc" className="text-blue-600 font-bold hover:text-blue-800 transition-colors flex items-center gap-1 group">
            Xem tất cả <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform"/>
          </Link>
        </div>

        {newsPosts.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {spotlightPost && (
              <div className="lg:col-span-7">
                <Link href={`/news/${spotlightPost.slug}`} className="group block">
                  <div className="w-full overflow-hidden mb-4 rounded-2xl shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={spotlightPost.thumbnail || "https://placehold.co/800x500?text=No+Image"} alt={spotlightPost.title} className="w-full aspect-[16/9] md:aspect-[3/2] object-cover transition-transform duration-500 group-hover:scale-105 bg-gray-200" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors leading-snug line-clamp-3">
                    {spotlightPost.title}
                  </h3>
                  <div className="text-sm text-gray-500 mb-3 font-medium uppercase tracking-wider">
                    Tin tức | {new Date(spotlightPost.createdAt).toLocaleDateString('vi-VN')}
                  </div>
                  <p className="text-gray-600 line-clamp-3 leading-relaxed text-base">
                    {getExcerpt(spotlightPost.content, 200)}
                  </p>
                </Link>
              </div>
            )}

            <div className="lg:col-span-5 flex flex-col">
              {otherNews.length > 0 ? otherNews.map((post, index) => (
                <Link key={post.id} href={`/news/${post.slug}`} className={`block group py-4 ${index === 0 ? 'pt-0' : ''} ${index !== otherNews.length - 1 ? 'border-b border-gray-200' : ''}`}>
                  <h4 className="text-lg font-bold text-gray-900 mb-1.5 group-hover:text-blue-700 transition-colors leading-snug line-clamp-2">
                    {post.title}
                  </h4>
                  <div className="text-xs text-gray-500 uppercase tracking-wider font-medium">
                    Tin tức | {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                  </div>
                </Link>
              )) : (
                <div className="text-gray-500 italic py-4">Đang cập nhật thêm tin tức...</div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-gray-500 py-10 text-center border-2 border-dashed border-gray-200 rounded-xl bg-white">
            Chưa có tin tức nào được đăng tải.
          </div>
        )}
      </div>
    </section>
  );

  const renderRecruitment = () => (
    <section className="bg-blue-50/80 py-12 md:py-16 border-t border-blue-100">
      <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center justify-center p-2.5 bg-blue-100 text-blue-600 rounded-full mb-3">
                <Briefcase className="w-5 h-5" />
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-3" style={{ color: dynamicConfig.colors.headingColor }}>Cơ hội nghề nghiệp</h2>
              <p className="text-gray-600 text-base">Gia nhập đội ngũ CTV để cùng kiến tạo những giá trị vượt trội và phát triển bản thân.</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">
              {recruitmentPosts.length > 0 ? recruitmentPosts.slice(0, 4).map(job => (
                  <HorizontalNewsCard key={job.id} data={job} type="recruitment" />
              )) : (
                  <div className="col-span-full text-center text-gray-500 py-12 bg-white border-2 border-dashed border-blue-200 rounded-2xl">
                      Hiện chưa có vị trí tuyển dụng nào đang mở. Vui lòng quay lại sau!
                  </div>
              )}
          </div>
          
          <div className="text-center">
              <Link href="/tuyen-dung">
                  <Button className="bg-white border border-blue-600 text-blue-700 hover:bg-blue-600 hover:text-white hover:shadow-md transition-all duration-300 rounded-full px-8 py-5 text-sm font-bold group">
                      Xem tất cả vị trí <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform"/>
                  </Button>
              </Link>
          </div>
      </div>
    </section>
  );

  const renderPartners = () => (
    <section className="bg-white pt-12 pb-2 overflow-hidden border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6 mb-6">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3" style={{ color: dynamicConfig.colors.headingColor }}>Đối tác kinh doanh</h2>
          <div className="w-16 h-1.5 mx-auto rounded-full" style={{ backgroundColor: dynamicConfig.colors.highlightColor }}></div>
        </div>
      </div>

      {partners.length > 0 ? (
          <div className="relative w-full flex overflow-x-hidden bg-white py-4 group">
              <div className="absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
              <div className="absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>
              
              <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
                  {partners.map((partner) => <PartnerLogoItem key={`loop1-${partner.id}`} partner={partner} />)}
                  {partners.map((partner) => <PartnerLogoItem key={`loop2-${partner.id}`} partner={partner} />)}
              </div>
          </div>
      ) : (
          <div className="text-center text-gray-500 pb-10 bg-white">
              Đang cập nhật danh sách đối tác...
          </div>
      )}
    </section>
  );

  return (
   <> 
    <Banner/>

    <main className="w-full flex flex-col">
      {dynamicConfig.sections.map((section) => {
        if (!section.visible) return null;
        switch (section.id) {
          case "intro": return <div key="intro">{renderIntro()}</div>;
          case "services": return <div key="services">{renderServices()}</div>;
          case "distribution": return <div key="distribution">{renderDistribution()}</div>;
          case "news": return <div key="news">{renderNews()}</div>;
          case "recruitment": return <div key="recruitment">{renderRecruitment()}</div>;
          case "partners": return <div key="partners">{renderPartners()}</div>;
          default: return null;
        }
      })}
    </main>
   </>
  );
}

// --- SUB COMPONENTS ---

// COMPONENT MỚI CHO LĨNH VỰC HOẠT ĐỘNG (Bưng từ trang Lĩnh vực sang)
function ServiceCard({ data, highlightColor }: { data: ServiceItem, highlightColor: string }) {
  // Tránh dính lỗi đúp thư mục khi ghép slug
  const finalSlug = data.slug.includes('/') ? data.slug : `linh-vuc-hoat-dong/${data.slug}`;

  return (
    <Link href={`/${finalSlug}`} className="block h-full group flex flex-col items-center">
      <div className="w-full flex flex-col h-full relative">
        <div className="relative w-full overflow-hidden shrink-0 h-64 md:h-72 rounded-t-xl bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={data.thumbnail || "https://placehold.co/600x400?text=No+Image"} 
            alt={data.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
          />
        </div>
        
        {/* Hộp nổi Text */}
        <div 
           className="relative z-10 w-[90%] mx-auto -mt-10 p-4 shadow-xl flex items-center justify-center min-h-[85px] transition-colors duration-300 rounded-b-lg" 
           style={{ backgroundColor: '#0c356e', borderBottom: `4px solid ${highlightColor}` }}
        >
          <h3 className="text-white font-bold text-center text-[15px] md:text-[17px] uppercase leading-snug line-clamp-2 drop-shadow-sm">
             {data.name}
          </h3>
        </div>
        
        {/* Nút giả Xem Chi Tiết */}
        <div className="mt-8 mb-4 flex justify-center w-full">
          <span 
             className="text-white font-bold text-sm px-8 py-2.5 rounded hover:opacity-90 transition-opacity shadow-md" 
             style={{ backgroundColor: highlightColor }}
          >
             XEM CHI TIẾT
          </span>
        </div>
      </div>
    </Link>
  );
}

function StoreCarousel({ locations }: { locations: Location[] }) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isHovered, setIsHovered] = useState(false);
    const [isInteracting, setIsInteracting] = useState(false); 
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const handleUserInteraction = useCallback(() => {
        setIsInteracting(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setIsInteracting(false);
        }, 5000);
    }, []);

    const scroll = useCallback((direction: 'left' | 'right') => {
        handleUserInteraction(); 
        if (scrollRef.current) {
            const container = scrollRef.current;
            const scrollAmount = 350; 
            if (direction === 'left') {
                container.scrollTo({ left: container.scrollLeft - scrollAmount, behavior: 'smooth' });
            } else {
                if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
                    container.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    container.scrollTo({ left: container.scrollLeft + scrollAmount, behavior: 'smooth' });
                }
            }
        }
    }, [handleUserInteraction]);

    useEffect(() => {
        if (isHovered || isInteracting || locations.length <= 1) return;
        const interval = setInterval(() => {
            if (scrollRef.current) {
                const container = scrollRef.current;
                const scrollAmount = 350;
                if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
                    container.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    container.scrollTo({ left: container.scrollLeft + scrollAmount, behavior: 'smooth' });
                }
            }
        }, 4000); 
        return () => clearInterval(interval);
    }, [isHovered, isInteracting, locations.length]);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    if (locations.length === 0) {
        return (
            <div className="text-center py-10 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 w-full">
                <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm font-medium">Không tìm thấy địa điểm nào phù hợp.</p>
            </div>
        );
    }

    return (
        <div 
            className="relative w-full group py-2" 
            onMouseEnter={() => setIsHovered(true)} 
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleUserInteraction} 
        >
            <button onClick={() => scroll('left')} className="absolute -left-4 top-1/2 -translate-y-1/2 z-20 bg-white text-blue-600 p-3 rounded-full shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 transition-all hover:bg-blue-600 hover:text-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-200" aria-label="Trượt trái">
                <ChevronLeft className="w-6 h-6" />
            </button>
            
            <div 
                ref={scrollRef} 
                className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-6 pt-2 scroll-smooth" 
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                onScroll={handleUserInteraction} 
            >
                {locations.map((loc) => (
                    <div key={loc.id} className="snap-start shrink-0">
                        <StoreLocationCard loc={loc} />
                    </div>
                ))}
            </div>
            
            <button onClick={() => scroll('right')} className="absolute -right-4 top-1/2 -translate-y-1/2 z-20 bg-white text-blue-600 p-3 rounded-full shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 transition-all hover:bg-blue-600 hover:text-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-200" aria-label="Trượt phải">
                <ChevronRight className="w-6 h-6" />
            </button>
        </div>
    );
}

function StoreLocationCard({ loc }: { loc: Location }) {
  const getGoogleMapLink = (address: string, name: string) => {
      const query = encodeURIComponent(`${name} ${address}`);
      return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };
  return (
      <div className="w-[280px] md:w-[320px] bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-200 hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col group h-full">
          <a href={getGoogleMapLink(loc.address, loc.name)} target="_blank" rel="noreferrer" className="relative h-44 w-full shrink-0 bg-slate-50 overflow-hidden block border-b border-gray-100">
              {loc.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={loc.img} alt={loc.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-300"><MapPin className="w-10 h-10 mb-2 opacity-50"/><span className="text-xs font-medium uppercase tracking-wider">Chưa có ảnh</span></div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white"><div className="flex flex-col items-center"><MapPin className="w-8 h-8 mb-2 animate-bounce"/><span className="font-bold text-sm">Chỉ đường tới đây</span></div></div>
          </a>
          <div className="p-5 flex-1 flex flex-col">
              <h3 className="font-bold text-gray-900 line-clamp-2 text-lg mb-3 group-hover:text-blue-600 transition-colors">{loc.name}</h3>
              <div className="space-y-3 text-sm text-gray-600 flex-1">
                  <div className="flex items-start gap-2"><MapPin size={16} className="text-red-500 mt-0.5 shrink-0"/> <span className="line-clamp-2 leading-relaxed">{loc.address}</span></div>
                  {loc.phone && (<div className="flex items-center gap-2"><Phone size={16} className="text-green-600 shrink-0"/> <a href={`tel:${loc.phone}`} className="font-semibold hover:text-blue-600 transition-colors">{loc.phone}</a></div>)}
              </div>
              <a href={getGoogleMapLink(loc.address, loc.name)} target="_blank" rel="noreferrer" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 text-blue-700 py-3 text-sm font-bold transition-all hover:bg-blue-600 hover:text-white"><Navigation className="h-4 w-4" /> Chỉ đường</a>
          </div>
      </div>
  );
}

function PartnerLogoItem({ partner }: { partner: Partner }) {
    return (
        <div className="flex-shrink-0 mx-4 md:mx-6 flex items-center justify-center w-[140px] md:w-[180px] h-[70px] md:h-[90px] bg-white rounded-xl border border-gray-100 p-3 hover:scale-105 hover:shadow-sm transition-all duration-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={partner.logoUrl} alt={partner.name} className="max-w-full max-h-full object-contain transition-transform duration-500 hover:scale-110"/>
        </div>
    );
}

function HorizontalNewsCard({ data, type }: { data: any, type: 'news' | 'recruitment' }) {
  const href = type === 'news' ? `/tin-tuc/${data.slug}` : `/tuyen-dung/${data.slug}`;
  const thumbnail = type === 'news' ? (data.thumbnail || "https://placehold.co/400x400?text=News") : "/ctvimg/recruitment-placeholder.jpg"; 
  return (
    <Link href={href} className="block h-full group">
        <div className="flex flex-col sm:flex-row gap-0 sm:gap-5 bg-white p-3 sm:p-4 rounded-3xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-100 h-full">
            <div className="relative w-full sm:w-40 h-40 flex-shrink-0 rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center">
                {type === 'news' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbnail} alt={data.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                    <div className="flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 w-full h-full">
                         <Briefcase className="w-8 h-8 text-blue-400 mb-2"/>
                         <span className="text-xs font-bold text-blue-500 tracking-widest uppercase">Tuyển Dụng</span>
                    </div>
                )}
            </div>
        
            <div className="flex flex-col justify-center flex-1 py-4 sm:py-2 pr-2">
                <div className={`text-xs font-bold mb-2.5 flex flex-wrap items-center gap-2 ${type === 'recruitment' ? 'text-orange-600' : 'text-blue-600'}`}>
                    {type === 'recruitment' ? (
                         <span className="flex items-center gap-1 text-gray-500 bg-gray-50 px-2 py-1 rounded border border-gray-100"><MapPin size={12}/> {data.location}</span>
                    ) : (
                         <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full"><Calendar size={12} /> {new Date(data.createdAt).toLocaleDateString('vi-VN')}</span>
                    )}
                </div>
                <h3 className="font-bold text-base md:text-lg mb-2 text-gray-900 leading-snug group-hover:text-blue-700 transition-colors line-clamp-2">{data.title}</h3>
                <div className="mt-auto pt-2 border-t border-gray-50">
                    <span className="text-xs md:text-sm font-bold text-gray-500 group-hover:text-blue-600 flex items-center gap-1 transition-colors">
                        {type === 'recruitment' ? 'Ứng tuyển ngay' : 'Đọc chi tiết'} <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform"/>
                    </span>
                </div>
            </div>
        </div>
    </Link>
  );
}