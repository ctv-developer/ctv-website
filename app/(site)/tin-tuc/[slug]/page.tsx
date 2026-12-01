"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation"; // Thêm usePathname
import {
  ChevronRight,
  ChevronLeft,
  ChevronsRight,
  ChevronsLeft,
  Loader2,
} from "lucide-react";
import { getNews } from "@/hooks/use-news";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
export const runtime = 'edge';
export default function CategoryNewsPage() {
  const params = useParams();
  const rawSlug = params?.slug as string; // Có thể chỉ là đoạn cuối của URL
  const pathname = usePathname(); // Lấy đường dẫn ĐẦY ĐỦ (VD: /tin-tuc/tin-trong-nuoc)

  const [tagName, setTagName] = useState("Đang tải...");
  const [tagPosts, setTagPosts] = useState<any[]>([]);
  const [sidebarPosts, setSidebarPosts] = useState<any[]>([]);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  
  const postsPerPage = 6; 

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const fetchOptions = { headers: { "ngrok-skip-browser-warning": "true" } };
        const tagsRes = await fetch(`${API_URL}/public/navbar-tags`, fetchOptions);
        const tagsTree = tagsRes.ok ? await tagsRes.json() : [];

        let currentTagId: string | null = null;
        let currentTagName = "Danh mục tin tức";

        // LOGIC MỚI: QUÉT TÌM TAG BẰNG ĐƯỜNG DẪN HOÀN CHỈNH (CẢ CHA LẪN CON)
        const findTagByPath = (tags: any[]) => {
            // Lấy URL hiện tại bỏ đi dấu "/" ở đầu. (VD: "tin-tuc/tin-trong-nuoc")
            const fullPath = pathname.replace(/^\//, ''); 
            
            for (let t of tags) {
                // Kiểm tra xem slug lưu trong Database có khớp với URL đầy đủ không
                // Hoặc khớp với đoạn cuối (phòng trường hợp người dùng không dùng nối chuỗi)
                if (t.slug === fullPath || t.slug === rawSlug) {
                    currentTagId = t.id;
                    currentTagName = t.name;
                    return true;
                }
                if (t.children && findTagByPath(t.children)) return true;
            }
            return false;
        }
        
        findTagByPath(tagsTree);
        setTagName(currentTagName);

        const data = await getNews();
        const sortedData = data.sort((a: any, b: any) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        
        setSidebarPosts(sortedData.slice(0, 6));

        const filteredPosts = sortedData.filter((post: any) => {
             if (post.tagIds && Array.isArray(post.tagIds) && currentTagId) {
                 if (post.tagIds.includes(currentTagId)) return true;
             }
             if (currentTagId) {
                 const oldTagId = post.tagId || post.tag?.id || post.parentTagId;
                 if (oldTagId === currentTagId) return true;
             }
            
             const postSlug = post.slugTag || post.tag?.slug;
             if (postSlug === rawSlug || postSlug === pathname.replace(/^\//, '')) return true;

             return false;
        });

        setTagPosts(filteredPosts);

      } catch (error) {
        console.error("Lỗi tải tin tức:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    // Đảm bảo web đã load xong đường dẫn trước khi gọi API
    if (pathname) fetchData();
  }, [pathname, rawSlug]);

  const listPosts = tagPosts.slice(1);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentListPosts = listPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(listPosts.length / postsPerPage);

  const getPageNumbers = () => {
    const maxVisiblePages = 5;
    const startPage = Math.max(
      1,
      Math.min(currentPage - Math.floor(maxVisiblePages / 2), totalPages - maxVisiblePages + 1)
    );
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, index) => startPage + index
    );
  };

  const goToPage = (page: number) => {
    const nextPage = Math.min(Math.max(page, 1), totalPages);
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const featuredPost = tagPosts[0]; 

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-white pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* ==========================================
            HEADER: BREADCRUMB & TIÊU ĐỀ LỚN
            ========================================== */}
        <div className="mb-10">
            <div className="flex items-center gap-2 text-[13px] text-gray-500 mb-5 font-medium">
               <Link href="/" className="hover:text-blue-600 transition-colors">Trang chủ</Link>
               <span>|</span>
               <Link href="/tin-tuc" className="hover:text-blue-600 transition-colors">Tin tức</Link>
               <span>|</span>
               <span className="text-gray-400">{tagName}</span>
            </div>
            <h1 className="text-[36px] md:text-[42px] font-extrabold text-gray-900 tracking-tight leading-tight w-full md:w-2/3">
                {tagName}
            </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 border-t border-gray-200 pt-8">
          
          {/* ==========================================
              CỘT TRÁI (2/3): BÀI TO + LƯỚI BÀI NHỎ 2 CỘT
              ========================================== */}
          <div className="lg:col-span-8">
            
            {/* 1. BÀI TO NHẤT (Chỉ hiện ở trang 1) */}
            {featuredPost && currentPage === 1 ? (
              <div className="mb-10 border-b border-gray-200 pb-10">
                <Link href={`/news/${featuredPost.slug}`} className="block mb-5 overflow-hidden rounded-[2px] bg-slate-100">
                  <div className="aspect-[16/10] md:aspect-[2/1] relative">
                    <img 
                      src={featuredPost.thumbnail || "https://placehold.co/800x450"} 
                      alt={featuredPost.title}
                      className="absolute inset-0 w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  </div>
                </Link>
                <Link href={`/news/${featuredPost.slug}`} className="block group">
                  <h2 className="text-[22px] md:text-[26px] font-bold text-gray-900 leading-snug mb-3 group-hover:text-blue-800 transition-colors">
                    {featuredPost.title}
                  </h2>
                </Link>
                <p className="text-[13px] text-gray-500 font-medium">
                  {tagName} | {new Date(featuredPost.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
            ) : null}

            {!featuredPost && (
               <div className="bg-gray-50 rounded-lg p-10 text-center border border-gray-100">
                  <p className="text-gray-500 font-medium mb-2">Chưa có bài viết nào trong chuyên mục này.</p>
               </div>
            )}

            {/* 2. LƯỚI BÀI NHỎ - CHIA 2 CỘT */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
               {currentListPosts.map((post) => (
                  <div key={post.id} className="border-b border-gray-200 pb-8 flex flex-col h-full">
                     <Link href={`/news/${post.slug}`} className="block mb-4 overflow-hidden rounded-[2px] aspect-[16/10] bg-slate-100 shrink-0">
                        <img 
                          src={post.thumbnail || "https://placehold.co/600x400"} 
                          alt={post.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
                        />
                     </Link>
                     <div className="flex flex-col flex-1">
                         <Link href={`/news/${post.slug}`} className="block group mb-2.5">
                            <h3 className="text-[17px] font-bold text-gray-900 leading-snug group-hover:text-blue-800 transition-colors line-clamp-3">
                               {post.title}
                            </h3>
                         </Link>
                         <p className="text-[13px] text-gray-500 font-medium mt-auto">
                            {tagName} | {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                         </p>
                     </div>
                  </div>
               ))}
            </div>

            {/* PHÂN TRANG */}
            {totalPages > 1 && (
              <nav
                className="mt-8 flex items-center justify-center gap-1 pt-6"
                aria-label="Phân trang tin tức"
              >
                <button
                  type="button"
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  aria-label="Về trang đầu"
                  title="Trang đầu"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 disabled:pointer-events-none disabled:opacity-35"
                >
                  <ChevronsLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Trang trước"
                  title="Trang trước"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 disabled:pointer-events-none disabled:opacity-35"
                >
                  <ChevronLeft size={16} />
                </button>

                {getPageNumbers().map((pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    onClick={() => goToPage(pageNumber)}
                    aria-label={`Đi đến trang ${pageNumber}`}
                    aria-current={currentPage === pageNumber ? "page" : undefined}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-all ${
                      currentPage === pageNumber
                        ? "border-blue-800 bg-blue-800 text-white shadow-sm"
                        : "border-gray-200 text-gray-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Trang sau"
                  title="Trang sau"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 disabled:pointer-events-none disabled:opacity-35"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  aria-label="Đến trang cuối"
                  title="Trang cuối"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 disabled:pointer-events-none disabled:opacity-35"
                >
                  <ChevronsRight size={16} />
                </button>
              </nav>
            )}
          </div>

          {/* ==========================================
              CỘT PHẢI (1/3): SIDEBAR TIN NỔI BẬT
              ========================================== */}
          <div className="lg:col-span-4 lg:pl-6 border-l-0 lg:border-l border-gray-200">
             <div className="sticky top-28">
              <h3 className="text-[14px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-200 pb-3 mb-6">
                Tin nổi bật
              </h3>
              
              <div className="space-y-6">
                {sidebarPosts.map((post) => (
                  <Link key={post.id} href={`/news/${post.slug}`} className="flex gap-4 group border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                    <div className="flex-1 flex flex-col">
                      <h4 className="font-bold text-[14px] text-gray-900 leading-snug group-hover:text-blue-800 transition-colors line-clamp-3 mb-2">
                        {post.title}
                      </h4>
                      <p className="text-[12px] text-gray-400 mt-auto font-medium">
                         {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <div className="w-[100px] h-[65px] shrink-0 overflow-hidden bg-gray-100 rounded-[2px]">
                      <img 
                        src={post.thumbnail || "https://placehold.co/150x100"} 
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
