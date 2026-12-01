import Link from "next/link";
import { Tag as TagIcon, AlertCircle, Clock, ArrowRight, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getTagBySlug, getPostsBySlug } from "@/hooks/use-slug"; 

// Bật chế độ chạy Động (Dynamic) trên server siêu tốc của Cloudflare
export const runtime = 'edge';

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  // Chặn rác nếu trình duyệt tự gọi file hệ thống
  if (!slug || slug === 'favicon.ico') return null;

  const tagInfo = await getTagBySlug(slug);
  
  if (!tagInfo) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center pt-24">
        <AlertCircle className="w-12 h-12 text-gray-300 mb-4" />
        <h1 className="text-xl font-bold text-gray-500">Không tìm thấy chủ đề này!</h1>
        <Link href="/" className="text-blue-600 hover:underline mt-2 font-medium">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const posts = await getPostsBySlug(slug);

  // --- TRƯỜNG HỢP 1: TRANG NỘI DUNG TĨNH (GIỚI THIỆU, DỊCH VỤ...) ---
  if (tagInfo.type === 'STATIC') {
      const pageContent = posts.length > 0 ? posts[0] : null;

      if (!pageContent) {
          return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-24">
                <div className="text-center">
                    <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4 animate-pulse"/>
                    <h1 className="text-2xl font-bold text-gray-700 mb-2">{tagInfo.name}</h1>
                    <p className="text-gray-500">Nội dung đang được cập nhật...</p>
                </div>
            </div>
          );
      }

      return (
        <div className="min-h-screen bg-gray-50 pt-28 pb-10">
            <div className="max-w-5xl mx-auto px-4">
                <Card className="rounded-2xl shadow-lg border-none overflow-hidden">
                    {pageContent.thumbnail && (
                        <div className="w-full h-[300px] md:h-[400px] relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={pageContent.thumbnail} alt={pageContent.title} className="w-full h-full object-cover"/>
                            <div className="absolute inset-0 bg-black/10"/>
                        </div>
                    )}
                    
                    <CardContent className="p-8 md:p-12 bg-white">
                        <div className="border-b pb-6 mb-8 text-center">
                            <h1 className="text-3xl md:text-4xl font-extrabold text-blue-900 uppercase tracking-tight">
                                {pageContent.title}
                            </h1>
                        </div>
                        <div 
                            className="prose prose-lg max-w-none text-gray-800 leading-relaxed
                                prose-headings:font-bold prose-headings:text-blue-900
                                prose-a:text-blue-600 prose-img:rounded-xl prose-img:shadow-md
                                [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                            dangerouslySetInnerHTML={{ __html: pageContent.content }}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
      );
  }

  // --- TRƯỜNG HỢP 2: DANH SÁCH BÀI VIẾT (POST) ---
  return (
    <div className="bg-gray-50 min-h-screen pt-28 pb-10">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Header Tag */}
        <div className="mb-8 border-b pb-4">
           <span className="text-blue-600 text-sm font-bold uppercase tracking-wider flex items-center gap-2 mb-2">
             <TagIcon size={16}/> Chuyên mục tin tức
           </span>
           <h1 className="text-4xl font-extrabold text-gray-900 capitalize">
             {tagInfo.name}
           </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {posts.length > 0 ? posts.map((post) => (
             <article key={post.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full group">
                 
                 <Link href={`/news/${post.slug}`} className="block h-52 w-full relative overflow-hidden bg-gray-200">
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                   <img 
                     src={post.thumbnail || "https://placehold.co/600x400?text=No+Image"} 
                     alt={post.title} 
                     className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                   />
                 </Link>
                 
                 <div className="p-6 flex-1 flex flex-col">
                   <div className="text-xs text-gray-400 mb-3 flex items-center gap-1 font-medium">
                      <Clock size={12} /> {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                   </div>
                   
                   <h2 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      <Link href={`/news/${post.slug}`}>
                        {post.title}
                      </Link>
                   </h2>
                   
                   <Link href={`/news/${post.slug}`} className="mt-auto inline-flex items-center text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors">
                     Đọc tiếp <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform"/>
                   </Link>
                 </div>
             </article>
           )) : (
             <div className="col-span-1 md:col-span-2 lg:col-span-3 py-16 text-center bg-white rounded-xl border border-dashed border-gray-200">
               <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-3"/>
               <p className="text-gray-500">Chưa có bài viết nào trong chuyên mục này.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}