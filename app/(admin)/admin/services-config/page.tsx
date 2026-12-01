"use client";

import { useState, useEffect } from "react";
import { Save, LayoutGrid, Image as ImageIcon, Loader2, UploadCloud, Edit, Plus, Trash2, Columns, Columns2, Columns3, CheckCircle, Type, X } from "lucide-react";
import { toast } from "sonner";
import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload";
import { Button } from "@/components/ui/button";
import Editor from "@/components/Editor"; 
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ==========================================
// CẤU TRÚC BLOCK & COMPONENT CHÍNH
// ==========================================
type ColumnContent = { type: 'empty' | 'image' | 'text'; value: string; };
type ContentBlock = { id: string; cols: number; columns: ColumnContent[]; };

export default function ServicesConfigAdmin() {
  const [loading, setLoading] = useState(false);
  const { uploadImage } = useCloudinaryUpload();

  const [config, setConfig] = useState({ title: "Lĩnh vực hoạt động", description: "Cung cấp các sản phẩm...", bannerUrl: "", layout: "grid-cols-3" });
  const [parentTag, setParentTag] = useState<any>(null);
  const [parentServiceId, setParentServiceId] = useState<string | null>(null);
  const [childTags, setChildTags] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [activeTag, setActiveTag] = useState<any>(null);
  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);
  const [postTitle, setPostTitle] = useState("");
  const [postThumbnail, setPostThumbnail] = useState("");
  const [postBannerUrl, setPostBannerUrl] = useState(""); 
  
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [savingPost, setSavingPost] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  const getHeaders = () => ({ "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("token")}`, "ngrok-skip-browser-warning": "true" });

  const loadData = async () => {
    try {
      setLoadingData(true);
      const [tagsRes, servicesRes] = await Promise.all([ fetch(`${API_URL}/public/navbar-tags`, { headers: getHeaders() }), fetch(`${API_URL}/public/services`, { headers: getHeaders() }) ]);
      if (tagsRes.ok && servicesRes.ok) {
         const tagsTree = await tagsRes.json();
         const allServices = await servicesRes.json();
         setServices(allServices);
         const pTag = tagsTree.find((t: any) => t.slug === 'linh-vuc-hoat-dong' || t.slug === 'services');
         if (pTag) {
            setParentTag(pTag);
            if (pTag.children) setChildTags(pTag.children);
            const pService = allServices.find((s: any) => s.slug === pTag.slug);
            if (pService) {
               setParentServiceId(pService.id);
               let lay = "grid-cols-3"; try { const parsed = JSON.parse(pService.content); if (parsed.layout) lay = parsed.layout; } catch(e) {}
               setConfig({ title: pService.name || pTag.name, description: pService.description || "", bannerUrl: pService.banner || "", layout: lay });
            }
         }
      }
    } catch (error) { toast.error("Lỗi tải dữ liệu"); } finally { setLoadingData(false); }
  };
  useEffect(() => { loadData(); }, []);

  const handleSaveConfig = async () => {  
    if (!parentTag) return toast.error("Không tìm thấy danh mục gốc Lĩnh vực!");
    setLoading(true);
    try {
      const url = parentServiceId ? `${API_URL}/admin/services/${parentServiceId}` : `${API_URL}/admin/services`;
      const payload = { name: config.title, slug: parentTag.slug, description: config.description, banner: config.bannerUrl, content: JSON.stringify({ layout: config.layout }) };
      const res = await fetch(url, { method: parentServiceId ? "PUT" : "POST", headers: getHeaders(), body: JSON.stringify(payload) });
      if (res.ok) { toast.success("Lưu cấu hình trang chính thành công!"); loadData(); } else throw new Error();
    } catch(e) { toast.error("Lỗi khi lưu!"); } finally { setLoading(false); }
  };

  const handleUploadBanner = async (file: File) => { const url = await uploadImage(file); if (url) setConfig((current) => ({ ...current, bannerUrl: url })); };
  const handleUploadThumbnail = async (file: File) => { const url = await uploadImage(file); if (url) setPostThumbnail(url); };
  const handleUploadItemBanner = async (file: File) => { const url = await uploadImage(file); if (url) setPostBannerUrl(url); };

  const addBlock = (cols: number) => {
      setBlocks([...blocks, { id: Date.now().toString(), cols, columns: Array(cols).fill({ type: 'empty', value: '' }) }]);
  };
  const removeBlock = (id: string) => setBlocks(blocks.filter(b => b.id !== id));

  const setColumnType = (blockId: string, colIndex: number, type: 'image'|'text') => {
      setBlocks(prev => prev.map(b => {
          if (b.id !== blockId) return b;
          const newCols = [...b.columns]; newCols[colIndex] = { type, value: '' };
          return { ...b, columns: newCols };
      }));
  };
  
  const clearColumn = (blockId: string, colIndex: number) => {
      setBlocks(prev => prev.map(b => {
          if (b.id !== blockId) return b;
          const newCols = [...b.columns]; newCols[colIndex] = { type: 'empty', value: '' };
          return { ...b, columns: newCols };
      }));
  };
  
  const updateColumnValue = (blockId: string, colIndex: number, value: string) => {
      setBlocks(prev => prev.map(b => {
          if (b.id !== blockId) return b;
          const newCols = [...b.columns]; newCols[colIndex] = { ...newCols[colIndex], value };
          return { ...b, columns: newCols };
      }));
  };

  const handleUploadBlockColumnImage = async (blockId: string, colIndex: number, file: File) => {
    setUploadingSlot(`${blockId}-${colIndex}`);
    const url = await uploadImage(file);
    if (url) updateColumnValue(blockId, colIndex, url);
    setUploadingSlot(null);
  };

  const openEditor = (tag: any, existingService: any) => {
    setActiveTag(tag);
    if (existingService) {
      setActiveServiceId(existingService.id); setPostTitle(existingService.name); setPostThumbnail(existingService.thumbnail || ""); setPostBannerUrl(existingService.banner || "");
      try { 
          const parsed = JSON.parse(existingService.content); 
          if (Array.isArray(parsed)) {
              const mapped = parsed.map((b: any) => {
                  if (b.columns) return b; 
                  if (b.type === 'text' || b.htmlContent) return { id: b.id || Date.now().toString(), cols: 1, columns: [{ type: 'text', value: b.htmlContent || '' }] };
                  if (b.type === 'image' || b.images) return { id: b.id || Date.now().toString(), cols: b.cols || 1, columns: (b.images || []).map((img:string) => ({ type: img ? 'image' : 'empty', value: img })) };
                  return { id: Date.now().toString(), cols: 1, columns: [{ type: 'empty', value: '' }] };
              });
              setBlocks(mapped);
          } else setBlocks([]);
      } catch (e) { 
          if (existingService.content && existingService.content.trim() !== "") setBlocks([{ id: Date.now().toString(), cols: 1, columns: [{ type: 'text', value: existingService.content }] }]); else setBlocks([]); 
      }
    } else { setActiveServiceId(null); setPostTitle(tag.name); setPostThumbnail(""); setPostBannerUrl(""); setBlocks([]); }
    setIsEditing(true);
  };

  const handleSavePost = async () => {
    if (!postTitle.trim()) return toast.error("Vui lòng nhập tiêu đề!");
    setSavingPost(true);
    try {
      const url = activeServiceId ? `${API_URL}/admin/services/${activeServiceId}` : `${API_URL}/admin/services`;
      const payload = { name: postTitle, slug: activeTag.slug, thumbnail: postThumbnail, banner: postBannerUrl, content: JSON.stringify(blocks) };
      const res = await fetch(url, { method: activeServiceId ? "PUT" : "POST", headers: getHeaders(), body: JSON.stringify(payload) });
      if (res.ok) { toast.success("Đã lưu thiết kế!"); setIsEditing(false); loadData(); } else throw new Error();
    } catch (error) { toast.error("Lỗi khi lưu."); } finally { setSavingPost(false); }
  };

  const layoutOptions = [ { id: "grid-cols-2", name: "2 Cột", icon: <div className="flex gap-1 h-8"><div className="bg-blue-200 flex-1 rounded"></div><div className="bg-blue-200 flex-1 rounded"></div></div> }, { id: "grid-cols-3", name: "3 Cột", icon: <div className="flex gap-1 h-8"><div className="bg-blue-200 flex-1 rounded"></div><div className="bg-blue-200 flex-1 rounded"></div><div className="bg-blue-200 flex-1 rounded"></div></div> }, { id: "grid-cols-4", name: "4 Cột", icon: <div className="flex gap-1 h-8"><div className="bg-blue-200 flex-1 rounded"></div><div className="bg-blue-200 flex-1 rounded"></div><div className="bg-blue-200 flex-1 rounded"></div><div className="bg-blue-200 flex-1 rounded"></div></div> } ];

  return (
    <div className="max-w-6xl mx-auto p-6 font-sans">
      <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
        <div><h1 className="text-2xl font-bold flex items-center gap-2"><LayoutGrid className="text-[#1352a1]"/> Quản lý: Lĩnh vực hoạt động</h1></div>
        <Button onClick={handleSaveConfig} disabled={loading} className="bg-[#1352a1] hover:bg-blue-800 text-white">{loading ? <Loader2 className="animate-spin mr-2"/> : <Save className="mr-2"/>} Lưu Cấu Hình</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-5">
            <h2 className="font-bold text-lg border-b pb-2">1. Hiển thị Trang chính</h2>
            <div><label className="block text-sm font-bold mb-2">Tiêu đề chính</label><input type="text" value={config.title} onChange={e => setConfig({...config, title: e.target.value})} className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-300 text-sm" /></div>
            <div><label className="block text-sm font-bold mb-2">Mô tả ngắn</label><textarea value={config.description} onChange={e => setConfig({...config, description: e.target.value})} className="w-full border rounded-lg p-2.5 outline-none h-24 text-sm" /></div>
            <div>
              <label className="block text-sm font-bold mb-2">Ảnh Banner Cover</label>
              <ImageSourcePicker
                onFileSelected={handleUploadBanner}
                onLibrarySelected={(url) => setConfig((current) => ({...current, bannerUrl: url}))}
              >
                {(open) => <div className="relative h-40 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer overflow-hidden hover:bg-slate-50" onClick={open}>{config.bannerUrl ? <img src={config.bannerUrl} className="absolute inset-0 w-full h-full object-cover" /> : <div className="flex flex-col items-center gap-2 text-gray-400"><UploadCloud/><span className="text-xs">Chọn nguồn ảnh</span></div>}</div>}
              </ImageSourcePicker>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <h2 className="font-bold text-lg border-b pb-2 mb-4">2. Bố cục danh sách</h2>
             <div className="grid grid-cols-2 gap-4">{layoutOptions.map(opt => ( <div key={opt.id} onClick={() => setConfig({...config, layout: opt.id})} className={`p-3 rounded-xl border-2 cursor-pointer ${config.layout === opt.id ? 'border-[#1352a1] bg-blue-50' : 'border-gray-100 hover:bg-gray-50'}`}> {opt.icon} <p className="text-center text-xs font-bold mt-2 text-gray-700">{opt.name}</p> </div> ))}</div>
          </div>
        </div>

        <div className="lg:col-span-7">
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-full">
              <h2 className="font-bold text-lg text-gray-900 border-b pb-3 mb-5">3. Quản lý Trang Chi tiết</h2>
              {loadingData ? <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-[#1352a1]"/></div> : (
                 <div className="space-y-3">{childTags.map(tag => {
                       const service = services.find(s => s.slug === tag.slug);
                       return (
                         <div key={tag.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div>
                               <div className="flex items-center gap-2 mb-1"><h3 className="font-bold text-gray-800 text-base">{tag.name}</h3>{service && <CheckCircle className="w-4 h-4 text-green-500"/>}</div>
                               <p className={`text-xs font-medium uppercase ${service ? 'text-green-600' : 'text-red-500'}`}>{service ? "Đã nhập liệu" : "Chưa có dữ liệu"}</p>
                            </div>
                            <Button onClick={() => openEditor(tag, service)} variant={service ? "outline" : "default"} className={service ? "border-[#1352a1] text-[#1352a1]" : "bg-[#1352a1] text-white"}>{service ? <Edit className="w-4 h-4 mr-2"/> : <Plus className="w-4 h-4 mr-2"/>} Sửa</Button>
                         </div>
                       )
                 })}</div>
              )}
           </div>
        </div>
      </div>

      {isEditing && activeTag && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex justify-center items-center p-4 animate-in fade-in">
           <div className="bg-slate-100 w-full max-w-6xl h-full max-h-[95vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
              <div className="flex justify-between items-center p-4 border-b bg-white shadow-sm z-10">
                 <h2 className="font-bold text-xl flex items-center gap-2"><ImageIcon className="text-[#1352a1]"/> Thiết lập: {activeTag.name}</h2>
                 <div className="flex gap-3"><Button variant="ghost" onClick={() => setIsEditing(false)}>Đóng</Button><Button onClick={handleSavePost} disabled={savingPost} className="bg-[#1352a1] text-white"><Save className="mr-2 w-4 h-4"/> Lưu Lại</Button></div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-6">
                 <div className="bg-white p-5 rounded-xl border flex flex-col md:grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold mb-2">1. Ảnh Banner (Trang chi tiết)</label>
                      <ImageSourcePicker onFileSelected={handleUploadItemBanner} onLibrarySelected={setPostBannerUrl}>
                        {(open) => <div className="relative h-32 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer overflow-hidden bg-slate-50" onClick={open}>{postBannerUrl ? <img src={postBannerUrl} className="w-full h-full object-cover" /> : <div className="flex flex-col items-center gap-2 text-gray-400"><UploadCloud/><span className="text-xs">Chọn nguồn ảnh</span></div>}</div>}
                      </ImageSourcePicker>
                    </div>
                    <div>
                      <label className="block text-sm font-bold mb-2">2. Ảnh Thẻ (Ngoài danh sách)</label>
                      <ImageSourcePicker onFileSelected={handleUploadThumbnail} onLibrarySelected={setPostThumbnail}>
                        {(open) => <div className="relative h-32 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer overflow-hidden bg-slate-50" onClick={open}>{postThumbnail ? <img src={postThumbnail} className="w-full h-full object-cover" /> : <div className="flex flex-col items-center gap-2 text-gray-400"><ImageIcon/><span className="text-xs">Chọn nguồn ảnh</span></div>}</div>}
                      </ImageSourcePicker>
                    </div>
                 </div>

                 {/* KHU VỰC THÊM HÀNG (ROW) VÀ CHỌN LOẠI CỘT */}
                 <div className="bg-white p-5 rounded-xl border flex-1 flex flex-col shadow-sm">
                    <div className="flex justify-between items-center mb-6 border-b pb-4 flex-wrap gap-4">
                        <h3 className="font-bold text-lg">3. Xây dựng Bố cục Nội dung</h3>
                        <div className="flex gap-2 bg-slate-50 p-1.5 rounded-lg border">
                           <span className="text-xs font-bold text-gray-500 py-1.5 px-2">Thêm dòng:</span>
                           <Button variant="outline" size="sm" onClick={() => addBlock(1)}><Columns className="w-4 h-4 mr-1"/> 1 Cột</Button>
                           <Button variant="outline" size="sm" onClick={() => addBlock(2)}><Columns2 className="w-4 h-4 mr-1"/> 2 Cột</Button>
                           <Button variant="outline" size="sm" onClick={() => addBlock(3)}><Columns3 className="w-4 h-4 mr-1"/> 3 Cột</Button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {blocks.map((block) => (
                           <div key={block.id} className="relative group bg-gray-100/50 p-3 rounded-xl border border-dashed border-gray-300">
                              <button onClick={() => removeBlock(block.id)} className="absolute -top-3 -right-3 w-7 h-7 bg-red-100 text-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 shadow hover:bg-red-500 hover:text-white transition-all z-10"><Trash2 size={14}/></button>
                              
                              <div className={`grid gap-4 ${block.cols === 2 ? 'grid-cols-2' : block.cols === 3 ? 'grid-cols-3' : 'grid-cols-1'}`}>
                                  {block.columns.map((col, cIndex) => (
                                     <div key={cIndex} className="relative bg-white border rounded-xl overflow-hidden min-h-[160px] flex flex-col group/col shadow-sm">
                                        
                                        {/* Nút Xóa Cột (Chỉ hiện khi đã chọn Ảnh hoặc Chữ) */}
                                        {col.type !== 'empty' && (
                                           <button onClick={() => clearColumn(block.id, cIndex)} className="absolute top-2 right-2 w-6 h-6 bg-gray-800/50 text-white rounded flex items-center justify-center opacity-0 group-hover/col:opacity-100 hover:bg-red-500 z-10"><X size={14}/></button>
                                        )}

                                        {/* TRƯỜNG HỢP 1: CỘT TRỐNG -> CHO PHÉP CHỌN ẢNH HOẶC CHỮ */}
                                        {col.type === 'empty' && (
                                           <div className="flex-1 flex flex-col items-center justify-center gap-3 p-4">
                                              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Chọn nội dung cột</span>
                                              <div className="flex gap-2">
                                                 <Button variant="outline" size="sm" onClick={() => setColumnType(block.id, cIndex, 'image')} className="border-blue-200 hover:bg-blue-50 text-blue-700"><ImageIcon className="w-4 h-4 mr-1"/> Ảnh</Button>
                                                 <Button variant="outline" size="sm" onClick={() => setColumnType(block.id, cIndex, 'text')} className="border-emerald-200 hover:bg-emerald-50 text-emerald-700"><Type className="w-4 h-4 mr-1"/> Chữ</Button>
                                              </div>
                                           </div>
                                        )}

                                        {/* TRƯỜNG HỢP 2: CỘT LÀ ẢNH */}
                                        {col.type === 'image' && (
                                           <ImageSourcePicker
                                              disabled={uploadingSlot === `${block.id}-${cIndex}`}
                                              onFileSelected={(file) => handleUploadBlockColumnImage(block.id, cIndex, file)}
                                              onLibrarySelected={(url) => updateColumnValue(block.id, cIndex, url)}
                                           >
                                           {(open) => (
                                           <button type="button" onClick={open} className="flex-1 flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors p-2">
                                              {uploadingSlot === `${block.id}-${cIndex}` ? <Loader2 className="animate-spin text-blue-500"/> : 
                                               col.value ? <img src={col.value} className="w-full h-full object-cover rounded-lg" /> : <div className="flex flex-col items-center text-gray-400"><UploadCloud className="mb-2 w-8 h-8 opacity-50"/><span className="text-sm font-medium">Bấm để chọn nguồn ảnh</span></div>}
                                           </button>
                                           )}
                                           </ImageSourcePicker>
                                        )}

                                        {/* TRƯỜNG HỢP 3: CỘT LÀ CHỮ -> GỌI EDITOR TIPTAP SIÊU CẤP VÀO ĐÂY */}
                                        {col.type === 'text' && (
                                           <div className="flex-1 flex flex-col p-1">
                                              <Editor value={col.value} onChange={(val) => updateColumnValue(block.id, cIndex, val)} />
                                           </div>
                                        )}

                                     </div>
                                  ))}
                              </div>
                           </div>
                        ))}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
