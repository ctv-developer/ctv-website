"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2, ArrowLeft, Image as ImageIcon } from "lucide-react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const runtime = 'edge';

// Cấu trúc mới khớp với Admin
type ColumnContent = { type: 'empty' | 'image' | 'text'; value: string; };
type ContentBlock = { id: string; cols: number; columns: ColumnContent[]; };

export default function ServiceDetailPage() {
  const params = useParams();
  const slug = params.slug as string; 
  
  const [service, setService] = useState<any>(null);
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
       try {
           const headers = { "ngrok-skip-browser-warning": "true" };
           const res = await fetch(`${API_URL}/public/services`, { headers });
           
           if (res.ok) {
               const allServices = await res.json();
               const matchedService = allServices.find((s: any) => s.slug && s.slug.includes(slug));
               
               if (matchedService) {
                   setService(matchedService);
                   try {
                       const parsed = JSON.parse(matchedService.content);
                       if (Array.isArray(parsed)) setBlocks(parsed);
                   } catch (e) { setBlocks([]); }
               }
           }
       } catch (error) { console.error("Lỗi:", error); } finally { setLoading(false); }
    };
    fetchDetail();
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-[#1352a1]"/></div>;
  if (!service) return <div className="text-center py-20"><p>Đang cập nhật...</p></div>;

  // Xóa khoảng trắng đáy nếu block cuối cùng là 1 Cột Ảnh Tràn Viền
  const isLastBlock1ColImage = blocks.length > 0 && blocks[blocks.length - 1].cols === 1 && blocks[blocks.length - 1].columns[0]?.type === 'image';

  return (
    <main className={`bg-white min-h-screen ${isLastBlock1ColImage ? 'pb-0' : 'pb-16 md:pb-24'}`}>
      
      {/* BANNER */}
      <div className="relative w-full h-[40vh] md:h-[780px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={service.banner || service.thumbnail} alt={service.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full max-w-7xl mx-auto px-4 md:px-8 pb-12">
          <Link href="/linh-vuc-hoat-dong" className="text-blue-100 hover:text-white flex items-center text-sm font-bold mb-5 uppercase tracking-wider"><ArrowLeft className="w-4 h-4 mr-2"/> TRỞ VỀ LĨNH VỰC</Link>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white uppercase">{service.name}</h1>
          <div className="w-20 h-1.5 bg-[#e31837] mt-6"></div>
        </div>
      </div>

      {/* RENDER NỘI DUNG ĐỘNG (LƯỚI CHỮ & ẢNH) */}
      <div className="w-full mt-0 pt-0 flex flex-col gap-4 md:gap-8">
        {blocks.length > 0 ? (
           blocks.map((block) => {
             
             // 1️⃣ TRƯỜNG HỢP 1 CỘT (TRÀN VIỀN NẾU LÀ ẢNH, BO KHUNG NẾU LÀ CHỮ)
             if (block.cols === 1) {
               const col = block.columns[0];
               if (!col || col.type === 'empty') return null;

               if (col.type === 'image') {
                   return (
                     <div key={block.id} className="w-full bg-slate-100 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {col.value ? <img src={col.value} className="w-full h-auto block" alt="Full width" /> : null}
                     </div>
                   );
               }
               
               if (col.type === 'text') {
                   return (
                     <div key={block.id} className="w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10">
                     <div className="editor-content prose prose-slate max-w-none w-full text-base md:text-lg text-gray-800 leading-relaxed" dangerouslySetInnerHTML={{ __html: col.value }} />
                     </div>
                   );
               }
             }

             // 2️⃣ TRƯỜNG HỢP NHIỀU CỘT (2 HOẶC 3)
             return (
               <div key={block.id} className="w-full">
                 <div className={`grid gap-4 md:gap-8 ${block.cols === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
                    {block.columns.map((col, idx) => {
                        
                        if (col.type === 'image') {
                           return (
                               <div key={idx} className="w-full bg-gray-50 flex items-center justify-center overflow-hidden border border-gray-100">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  {col.value ? <img src={col.value} className="w-full h-auto block" alt="Col detail" /> : <div className="min-h-[250px]"/>}
                               </div>
                           );
                        }

                        if (col.type === 'text') {
                           return (
                               <div key={idx} className="w-full p-4 md:p-8 bg-white flex flex-col justify-center">
                                <div className="editor-content prose prose-slate max-w-none w-full text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: col.value }} />
                               </div>
                           );
                        }

                        return <div key={idx} className="hidden" />;
                    })}
                 </div>
               </div>
             );
           })
        ) : (
           <div className="text-center text-gray-500 py-10 italic mt-10">Nội dung đang được bổ sung...</div>
        )}
      </div>
    </main>
  );
}