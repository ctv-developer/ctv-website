"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, ChevronLeft, Loader2 } from "lucide-react";
import { getNews } from "@/hooks/use-news";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

type GroupedPostType = {
  id: string;
  name: string;
  slug: string;
  order: number;
  posts: any[];
};

export default function NewsPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [groupedPosts, setGroupedPosts] = useState<Record<string, GroupedPostType>>({});
  
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const sidebarPostsPerPage = 6; 

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // 1. Lấy cây Danh mục
        const fetchOptions = { headers: { "ngrok-skip-browser-warning": "true" } };
        const tagsRes = await fetch(`${API_URL}/public/navbar-tags`, fetchOptions);
        const tagsTree = tagsRes.ok ? await tagsRes.json() : [];

        // 2. Lập Bản Đồ TẤT CẢ các Tag
        const tagMap = new Map();
        const mapAllTags = (tags: any[]) => {
            tags.forEach(t => {
                tagMap.set(t.id, t);
                if (t.children && t.children.length > 0) {
                    mapAllTags(t.children);
                }
            });
        };
        mapAllTags(tagsTree);

        // 3. Lấy toàn bộ bài viết
        const data = await getNews();
        const sortedData = data.sort((a: any, b: any) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setPosts(sortedData);

        // 4. MÁY HÚT BỤI & PHÂN LOẠI
        const groups: Record<string, GroupedPostType> = {};

        sortedData.forEach((post: any) => {
            const idsToCheck = new Set<string>();
            if (post.tagIds && Array.isArray(post.tagIds)) {
                post.tagIds.forEach((id: string) => idsToCheck.add(id));
            }
            if (post.tagId) idsToCheck.add(post.tagId);
            if (post.tag?.id) idsToCheck.add(post.tag.id);

            let hasAssigned = false;

            idsToCheck.forEach(id => {
                const tagInfo = tagMap.get(id);
                if (tagInfo) {
                    // Ẩn khối cha "Tin tức" nếu nó là menu xổ xuống
                    if ((tagInfo.slug === 'tin-tuc' || tagInfo.slug === 'news') && tagInfo.children?.length > 0) return;

                    if (!groups[id]) {
                        groups[id] = { 
                            id: tagInfo.id, 
                            name: tagInfo.name, 
                            slug: tagInfo.slug, 
                            order: tagInfo.order || 0, 
                            posts: [] 
                        };
                    }
                    if (!groups[id].posts.some(p => p.id === post.id)) {
                        groups[id].posts.push(post);
                    }
                    hasAssigned = true;
                }
            });

            // BACKUP dò bằng slug
            if (!hasAssigned) {
                const pSlug = post.slugTag || post.tag?.slug || post.category;
                if (pSlug) {
                    let matchedId = null;
                    tagMap.forEach(t => { if (t.slug === pSlug) matchedId = t.id; });
                    if (matchedId) {
                        const tagInfo = tagMap.get(matchedId);
                        if ((tagInfo.slug === 'tin-tuc' || tagInfo.slug === 'news') && tagInfo.children?.length > 0) return;

                        if (!groups[matchedId]) {
                            groups[matchedId] = { 
                                id: tagInfo.id, 
                                name: tagInfo.name, 
                                slug: tagInfo.slug, 
                                order: tagInfo.order || 0, 
                                posts: [] 
                            };
                        }
                        if (!groups[matchedId].posts.some(p => p.id === post.id)) {
                            groups[matchedId].posts.push(post);
                        }
                    }
                }
            }
        });
        
        setGroupedPosts(groups);

      } catch (error) {
        console.error("Lỗi tải tin tức:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Phân trang Sidebar
  const indexOfLastPost = currentPage * sidebarPostsPerPage;
  const indexOfFirstPost = indexOfLastPost - sidebarPostsPerPage;
  const currentSidebarPosts = posts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(posts.length / sidebarPostsPerPage);

  // 💡 ĐÃ NÂNG CẤP: Hàm in số trang thông minh kèm dấu "..."
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      // Nếu ít hơn 5 trang thì in ra hết
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      // Nếu nhiều trang thì dùng dấu ...
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const renderPostItem = (post: any, showImage: boolean, groupName: string, hasBorderTop: boolean = false) => {
    if (!post) return null;
    return (
      <div className={`flex flex-col h-full ${hasBorderTop ? 'border-t border-gray-200 pt-5 mt-5' : ''}`}>
        {showImage && (
          <Link href={`/news/${post.slug}`} className="block mb-4 overflow-hidden rounded-[2px] aspect-[16/10] bg-slate-100 shrink-0">
            <img 
              src={post.thumbnail || "https://placehold.co/600x400"} 
              alt={post.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
            />
          </Link>
        )}
        <Link href={`/news/${post.slug}`} className="block group flex-1">
          <h3 className={`font-bold text-gray-900 leading-snug mb-2.5 group-hover:text-blue-800 transition-colors line-clamp-3 ${showImage ? 'text-[18px]' : 'text-[16px]'}`}>
            {post.title}
          </h3>
          <p className="text-[13px] text-gray-500 font-medium mt-auto flex items-center gap-1.5">
            <span className="text-gray-400">{groupName}</span>
            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
            <span>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
          </p>
        </Link>
      </div>
    );
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  const sortedGroups = Object.values(groupedPosts)
    .filter(group => group.posts && group.posts.length > 0)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-white pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          
          {/* ==========================================
              CỘT TRÁI (2/3): HIỂN THỊ CÁC TAG ĐÃ ĐƯỢC SẮP XẾP
              ========================================== */}
          <div className="lg:col-span-8 space-y-14">
            {sortedGroups.map((group) => {
              const p0 = group.posts[0];
              const p1 = group.posts[1];
              const p2 = group.posts[2];
              const p3 = group.posts[3];

              return (
                <div key={group.id} className="block">
                  <div className="flex justify-between items-end border-b-[3px] border-blue-900 pb-2 mb-6">
                    <h2 className="text-[22px] font-extrabold text-blue-900 uppercase tracking-tight">
                      {group.name}
                    </h2>
                    <Link 
                      href={`/${group.slug}`} 
                      className="text-[13px] font-bold text-gray-500 flex items-center hover:text-blue-600 transition-colors mb-1"
                    >
                      Xem tất cả <ChevronRight size={14} className="ml-0.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-0">
                    <div className="flex flex-col">
                      {renderPostItem(p0, true, group.name)}
                      {p2 && renderPostItem(p2, false, group.name, true)}
                    </div>
                    <div className="mt-8 md:mt-0 flex flex-col">
                      {p1 && renderPostItem(p1, true, group.name)}
                      {p3 && renderPostItem(p3, false, group.name, true)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ==========================================
              CỘT PHẢI (1/3): SIDEBAR TIN NỔI BẬT
              ========================================== */}
          <div className="lg:col-span-4 lg:pl-4">
            <div className="sticky top-28 bg-gray-50/50 p-6 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 border-b-2 border-gray-800 pb-3 mb-6">
                <div className="w-3 h-3 bg-red-600 rounded-sm"></div>
                <h3 className="text-[16px] font-extrabold text-gray-900 uppercase tracking-wide">
                  Tin nổi bật
                </h3>
              </div>
              
              <div className="space-y-6">
                {currentSidebarPosts.map((post) => (
                  <Link key={post.id} href={`/news/${post.slug}`} className="flex gap-4 group border-b border-gray-200/60 pb-6 last:border-0 last:pb-0">
                    <div className="flex-1 flex flex-col">
                      <h4 className="font-bold text-[15px] text-gray-800 leading-snug group-hover:text-blue-700 transition-colors line-clamp-3 mb-2">
                        {post.title}
                      </h4>
                      <p className="text-[12px] text-gray-400 mt-auto font-medium">
                        {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <div className="w-[120px] h-[80px] shrink-0 overflow-hidden bg-white rounded-[2px] shadow-sm border border-gray-100">
                      <img 
                        src={post.thumbnail || "https://placehold.co/150x100"} 
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      />
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-1 sm:gap-2 border-t border-gray-200 pt-6">
                  
                  {/* Nút Prev */}
                  <button 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-full border border-gray-200 text-gray-500 hover:text-[#1352a1] hover:bg-white hover:shadow-sm disabled:opacity-40 disabled:hover:shadow-none transition-all"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  
                  {/* Container bọc các số trang: Thêm flex-wrap để chống tràn */}
                  <div className="flex flex-wrap justify-center gap-1">
                    {getPageNumbers().map((num, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          if (typeof num === 'number') setCurrentPage(num);
                        }}
                        disabled={num === '...'}
                        className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold transition-all ${
                          currentPage === num 
                            ? 'bg-[#1352a1] text-white shadow-md' 
                            : num === '...'
                            ? 'text-gray-400 bg-transparent cursor-default'
                            : 'text-gray-600 hover:bg-white hover:text-[#1352a1] hover:shadow-sm'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>

                  {/* Nút Next */}
                  <button 
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-full border border-gray-200 text-gray-500 hover:text-[#1352a1] hover:bg-white hover:shadow-sm disabled:opacity-40 disabled:hover:shadow-none transition-all"
                  >
                    <ChevronRight size={18} />
                  </button>
                  
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}