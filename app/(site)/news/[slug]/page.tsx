import { Calendar, Clock, ArrowLeft, Share2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { getPostDetail, getNews } from "@/hooks/use-news";
import { Metadata } from "next";
import ShareButton from "@/components/post/ShareButton";
// Ép Next.js chạy động hoàn toàn trên Edge của Cloudflare
export const runtime = 'edge';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ======================================================================
// 👉 CÔNG CỤ XỬ LÝ NGÀY GIỜ TRÊN EDGE (CHỐNG LỆCH -7 TIẾNG)
// ======================================================================
const parseDateSafe = (dateStr: string) => {
    if (!dateStr) return 0;
    let safeStr = dateStr;
    // Bổ sung Z nếu Java trả về thiếu (để JS hiểu đây là UTC)
    if (!safeStr.endsWith('Z') && !safeStr.includes('+')) safeStr += 'Z';
    return new Date(safeStr).getTime();
};

const formatDateTimeVN = (dateStr: string) => {
    if (!dateStr) return { time: "", date: "", shortDate: "" };
    
    let safeStr = dateStr;
    if (!safeStr.endsWith('Z') && !safeStr.includes('+')) safeStr += 'Z';
    
    const d = new Date(safeStr);
    if (isNaN(d.getTime())) return { time: "", date: "", shortDate: "" };

    // Ép cứng múi giờ Việt Nam khi Render trên máy chủ Edge (UTC)
    const time = d.toLocaleTimeString('vi-VN', { 
        timeZone: 'Asia/Ho_Chi_Minh', 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    const date = d.toLocaleDateString('vi-VN', { 
        timeZone: 'Asia/Ho_Chi_Minh', 
        weekday: 'long', 
        day: 'numeric', 
        month: 'numeric', 
        year: 'numeric' 
    });

    const shortDate = d.toLocaleDateString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh'
    });

    return { time, date, shortDate };
};
// ======================================================================

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  
  if (!slug || slug === 'favicon.ico' || slug.includes('.')) {
    return { title: 'Không tìm thấy trang' };
  }

  try {
    const post: any = await getPostDetail(slug);
    
    if (!post || post.status !== 'APPROVED') {
      return { title: 'Bài viết không khả dụng | CTV' };
    }

    return {
      title: `${post.title} | CTV`,
      description: post.excerpt || post.title, 
      openGraph: {
        title: post.title,
        description: post.excerpt || post.title,
        url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://ctvco.com.vn'}/tin-tuc/${slug}`,
        siteName: 'CTV',
        images: [
          {
            url: post.thumbnail || 'https://ctvco.com.vn/default-share-image.jpg', 
            width: 1200,
            height: 630,
            alt: post.title,
          },
        ],
        locale: 'vi_VN',
        type: 'article',
      },
    };
  } catch (error) {
    return { title: 'Tin tức | CTV' };
  }
}


// --- COMPONENT CHÍNH ---
export default async function PostDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (!slug || slug === 'favicon.ico' || slug.includes('.')) {
    return null;
  }
  
  let post: any = null;
  let allPosts: any[] = [];
  let tagsTree: any[] = [];
  
  try {
    const [postData, newsData, tagsRes] = await Promise.all([
      getPostDetail(slug).catch(() => null),
      getNews().catch(() => []),
      fetch(`${API_URL}/public/navbar-tags`, { headers: { "ngrok-skip-browser-warning": "true" } }).then(r => r.json()).catch(() => [])
    ]);
    post = postData;
    allPosts = newsData;
    tagsTree = tagsRes;
  } catch (err) {
    post = null;
  }

  if (!post || post.status !== 'APPROVED') {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center pt-32">
        <AlertCircle className="w-16 h-16 text-slate-200 mb-6" />
        <h1 className="text-4xl font-black text-slate-900 mb-4">Bản tin không khả dụng</h1>
        <p className="text-slate-500 mb-8 max-w-md mx-auto font-medium">
          Nội dung bạn tìm kiếm có thể đã được thay đổi đường dẫn hoặc tạm gỡ bỏ.
        </p>
        <Link href="/tin-tuc" className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition-all">
          <ArrowLeft size={20} /> Quay lại danh sách tin tức
        </Link>
      </div>
    );
  }

  const flatTags = new Map();
  tagsTree.forEach((p: any) => {
      flatTags.set(p.id, { ...p, isChild: false });
      if (p.children) {
          p.children.forEach((c: any) => flatTags.set(c.id, { ...c, isChild: true, parentId: p.id }));
      }
  });

  let primaryTag: any = null;
  if (post.tagIds && Array.isArray(post.tagIds)) {
      for (const id of post.tagIds) {
          const t = flatTags.get(id);
          if (t && t.isChild) {
              primaryTag = t;
              break;
          }
      }
      if (!primaryTag && post.tagIds.length > 0) {
          primaryTag = flatTags.get(post.tagIds[0]);
      }
  }

  const parentTag = primaryTag?.parentId ? flatTags.get(primaryTag.parentId) : null;

  // Đã update logic sort ngày
  const featuredPosts = allPosts
    .filter((p: any) => p.id !== post.id && p.status === 'APPROVED')
    .sort((a: any, b: any) => parseDateSafe(b.createdAt) - parseDateSafe(a.createdAt))
    .slice(0, 5);

  // Đã update logic sort ngày
  const relatedPosts = allPosts
    .filter((p: any) => {
        if (p.id === post.id || p.status !== 'APPROVED') return false;
        if (!p.tagIds || !primaryTag) return false;
        return p.tagIds.includes(primaryTag.id);
    })
    .sort((a: any, b: any) => parseDateSafe(b.createdAt) - parseDateSafe(a.createdAt))
    .slice(0, 5);

  const postDateInfo = formatDateTimeVN(post.createdAt);

  return (
    <div className="min-h-screen bg-white pb-24 pt-28 md:pt-36">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* BREADCRUMB */}
        <div className="mb-8">
            <div className="flex items-center gap-2 text-[13px] text-gray-500 font-medium uppercase tracking-wider">
               <Link href="/" className="hover:text-blue-600 transition-colors">Trang chủ</Link>
               <span>|</span>
               
               {parentTag ? (
                   <>
                       <Link href={`/${parentTag.slug}`} className="hover:text-blue-600 transition-colors">{parentTag.name}</Link>
                       <span>|</span>
                       <Link href={`/${primaryTag.slug}`} className="text-gray-400 hover:text-blue-600 transition-colors">{primaryTag.name}</Link>
                   </>
               ) : primaryTag ? (
                   <Link href={`/tin-tuc/${primaryTag.slug}`} className="text-gray-400 hover:text-blue-600 transition-colors">{primaryTag.name}</Link>
               ) : (
                   <Link href="/tin-tuc" className="text-gray-400 hover:text-blue-600 transition-colors">Tin tức</Link>
               )}
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          
          {/* CỘT TRÁI (8/12): NỘI DUNG CHÍNH */}
          <div className="lg:col-span-8">
            <header className="mb-8">
              {primaryTag && (
                  <div className="flex items-center gap-3 mb-6">
                    <Link href={`/${primaryTag.slug}`} className="bg-blue-600 text-white text-[11px] font-black px-3 py-1 rounded uppercase tracking-widest shadow-sm hover:bg-blue-700 transition-colors">
                      {primaryTag.name}
                    </Link>
                    <div className="h-[1px] flex-1 bg-slate-100"></div>
                  </div>
              )}

              <h1 className="text-3xl md:text-[40px] font-extrabold text-slate-900 leading-[1.25] mb-6 tracking-tight">
                {post.title}
              </h1>
              
              <div className="flex flex-wrap items-end justify-between gap-4 py-4 border-b border-gray-200">
                <div>
                    <p className="font-bold text-gray-900 text-[15px]">{post.author || "Ban Biên Tập"}</p>
                    <p className="text-sm text-gray-500">CTV-P.HCNS</p>
                </div>
                <div className="text-sm text-gray-500 font-medium">
                    {postDateInfo.time} - {postDateInfo.date}
                </div>
              </div>
            </header>

         <div 
              className="editor-content prose prose-slate max-w-none w-full"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* 👉 Nút Chia sẻ sống động */}
            <div className="mt-12 flex items-center justify-end border-t border-gray-200 pt-6">
                <ShareButton title={post.title} />
            </div>
          </div>

          {/* CỘT PHẢI (4/12): SIDEBAR TIN TỨC */}
          <aside className="lg:col-span-4 lg:pl-6 border-l-0 lg:border-l border-gray-200 mt-12 lg:mt-0">
            <div className="sticky top-28 space-y-14">
                
                {/* --- KHỐI TIN NỔI BẬT --- */}
                <div>
                    <h3 className="text-[14px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-200 pb-3 mb-6">
                        Tin nổi bật
                    </h3>
                    <div className="space-y-6">
                        {featuredPosts.map((p: any) => (
                            <Link key={p.id} href={`/tin-tuc/${p.slug}`} className="flex gap-4 group border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                                <div className="flex-1 flex flex-col">
                                    <h4 className="font-bold text-[14px] text-gray-900 leading-snug group-hover:text-blue-800 transition-colors line-clamp-3 mb-2">
                                        {p.title}
                                    </h4>
                                    <p className="text-[12px] text-gray-400 mt-auto font-medium">
                                        {formatDateTimeVN(p.createdAt).shortDate}
                                    </p>
                                </div>
                                <div className="w-[100px] h-[65px] shrink-0 overflow-hidden bg-gray-100 rounded-[2px]">
                                    <img 
                                        src={p.thumbnail || "https://placehold.co/150x100"} 
                                        alt={p.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                                    />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* --- KHỐI CÙNG CHUYÊN MỤC --- */}
                {relatedPosts.length > 0 && (
                    <div>
                        <h3 className="text-[14px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-200 pb-3 mb-6">
                            Cùng chuyên mục
                        </h3>
                        <div className="space-y-6">
                            {relatedPosts.map((p: any) => (
                                <Link key={p.id} href={`/tin-tuc/${p.slug}`} className="flex gap-4 group border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                                    <div className="flex-1 flex flex-col">
                                        <h4 className="font-bold text-[14px] text-gray-900 leading-snug group-hover:text-blue-800 transition-colors line-clamp-3 mb-2">
                                            {p.title}
                                        </h4>
                                        <p className="text-[12px] text-gray-400 mt-auto font-medium">
                                            {formatDateTimeVN(p.createdAt).shortDate}
                                        </p>
                                    </div>
                                    <div className="w-[100px] h-[65px] shrink-0 overflow-hidden bg-gray-100 rounded-[2px]">
                                        <img 
                                            src={p.thumbnail || "https://placehold.co/150x100"} 
                                            alt={p.title}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                                        />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}