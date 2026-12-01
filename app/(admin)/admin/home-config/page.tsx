"use client";

import { useState } from "react";
import { Save, Eye, Palette, LayoutTemplate, GripVertical, Loader2, UploadCloud } from "lucide-react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { toast } from "sonner";
import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload";
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Cấu trúc mặc định
const DEFAULT_SECTIONS = [
  { id: "intro", label: "Giới thiệu", visible: true },
  { id: "services", label: "Lĩnh vực hoạt động", visible: true },
  { id: "distribution", label: "Hệ thống phân phối", visible: true },
  { id: "news", label: "Tin tức", visible: true },
  { id: "recruitment", label: "Tuyển dụng", visible: true },
  { id: "partners", label: "Đối tác", visible: true },
];

export default function AdminHomePage() {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    sections: DEFAULT_SECTIONS,
    images: {
      introImage: "/ctvimg/2.jpg",
      service1: "/ctvimg/1.jpg",
      service2: "/ctvimg/ctv1-14.jpg",
      service3: "/ctvimg/3.jpg",
    },
    colors: {
      headingColor: "#1e3a8a", 
      highlightColor: "#ef4444",
    },
  });

  // Xử lý khi Kéo Thả xong (Sắp xếp vị trí)
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(config.sections);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setConfig({ ...config, sections: items });
  };

  // Bật/tắt hiển thị khối
  const toggleSection = (id: string) => {
    const updatedSections = config.sections.map(sec => 
      sec.id === id ? { ...sec, visible: !sec.visible } : sec
    );
    setConfig({ ...config, sections: updatedSections });
  };
// Hàm Lưu lên Server
  const handleSave = async () => {
    setLoading(true);
    try {
      // Lấy token từ localStorage (giống như cách bạn làm ở trang Quản lý bài viết)
      const token = localStorage.getItem("token"); 

      const res = await fetch(`${API_URL}/admin/home-config`, {
        method: "POST", // Hoặc PUT tùy Backend của bạn
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`, // Gửi kèm token để xác thực Admin
          "ngrok-skip-browser-warning": "true"
        },
        body: JSON.stringify(config) // Biến toàn bộ state config thành chuỗi JSON
      });

      if (!res.ok) {
        throw new Error("Lỗi từ server khi lưu cấu hình");
      }

      toast.success("Đã lưu cấu hình và thay đổi vị trí thành công!");

    } catch (error) {
      toast.error("Lỗi: Không thể kết nối với máy chủ để lưu!");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="max-w-6xl mx-auto p-6 bg-slate-50 min-h-screen font-sans">
      <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutTemplate className="text-blue-600" /> Quản lý giao diện Trang chủ
          </h1>
          <p className="text-gray-500 text-sm mt-1">Sắp xếp vị trí, bật/tắt khối, đổi màu và cập nhật hình ảnh</p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md hover:shadow-lg"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Lưu thay đổi
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* CỘT TRÁI (Span 5): QUẢN LÝ VỊ TRÍ, HIỂN THỊ & MÀU SẮC */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* KÉO THẢ VỊ TRÍ */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Eye className="text-gray-400" /> Quản lý khối (Sections)
            </h2>
            <p className="text-xs text-gray-500 mb-5 border-b pb-3">Nắm giữ biểu tượng 6 chấm để kéo thả thay đổi vị trí</p>
            
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="sections-list">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                    {config.sections.map((sec, index) => (
                      <Draggable key={sec.id} draggableId={sec.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                              snapshot.isDragging ? "bg-blue-50 border-blue-300 shadow-lg scale-105" : "bg-gray-50 border-gray-100 hover:border-blue-100"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div {...provided.dragHandleProps} className="text-gray-400 hover:text-blue-600 cursor-grab active:cursor-grabbing p-1">
                                <GripVertical size={20} />
                              </div>
                              <span className={`font-bold ${sec.visible ? 'text-gray-800' : 'text-gray-400 line-through'}`}>
                                {index + 1}. {sec.label}
                              </span>
                            </div>
                            
                            <button
                              onClick={() => toggleSection(sec.id)}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                sec.visible ? 'bg-blue-600' : 'bg-gray-300'
                              }`}
                            >
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                sec.visible ? 'translate-x-6' : 'translate-x-1'
                              }`} />
                            </button>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>

          {/* MÀU SẮC */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2 border-b pb-3">
              <Palette className="text-gray-400" /> Tùy chỉnh màu chữ
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Màu tiêu đề chính</label>
                <div className="flex gap-3">
                  <input type="color" value={config.colors.headingColor}
                    onChange={(e) => setConfig({ ...config, colors: { ...config.colors, headingColor: e.target.value } })}
                    className="h-10 w-10 rounded cursor-pointer border-0" />
                  <input type="text" value={config.colors.headingColor}
                    onChange={(e) => setConfig({ ...config, colors: { ...config.colors, headingColor: e.target.value } })}
                    className="border border-gray-300 rounded-lg px-3 py-2 flex-1 text-sm font-mono uppercase" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Màu chữ nhấn mạnh</label>
                <div className="flex gap-3">
                  <input type="color" value={config.colors.highlightColor}
                    onChange={(e) => setConfig({ ...config, colors: { ...config.colors, highlightColor: e.target.value } })}
                    className="h-10 w-10 rounded cursor-pointer border-0" />
                  <input type="text" value={config.colors.highlightColor}
                    onChange={(e) => setConfig({ ...config, colors: { ...config.colors, highlightColor: e.target.value } })}
                    className="border border-gray-300 rounded-lg px-3 py-2 flex-1 text-sm font-mono uppercase" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (Span 7): QUẢN LÝ HÌNH ẢNH (Kéo thả Upload) */}
        <div className="lg:col-span-7">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <UploadCloud className="text-gray-400" /> Hình ảnh tĩnh trên trang
            </h2>
            <p className="text-xs text-gray-500 mb-6 border-b pb-3">Tin tức, Cửa hàng và Đối tác được quản lý riêng biệt</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploadZone 
                label="Ảnh khối Giới thiệu" 
                value={config.images.introImage} 
                onChange={(url) => setConfig({ ...config, images: { ...config.images, introImage: url } })} 
              />
              <ImageUploadZone 
                label="Dịch vụ: Xăng dầu" 
                value={config.images.service1} 
                onChange={(url) => setConfig({ ...config, images: { ...config.images, service1: url } })} 
              />
              <ImageUploadZone 
                label="Dịch vụ: Vận tải & Kho bãi" 
                value={config.images.service2} 
                onChange={(url) => setConfig({ ...config, images: { ...config.images, service2: url } })} 
              />
              <ImageUploadZone 
                label="Dịch vụ: Thương mại" 
                value={config.images.service3} 
                onChange={(url) => setConfig({ ...config, images: { ...config.images, service3: url } })} 
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// --- SUB COMPONENT: Ô KÉO THẢ TẢI ẢNH LÊN CLOUDINARY ---
function ImageUploadZone({ label, value, onChange }: { label: string, value: string, onChange: (url: string) => void }) {
  const { uploadImage, isUploading } = useCloudinaryUpload();
  const [isDragging, setIsDragging] = useState(false);

  const processFile = async (file: File) => {
    if (!file.type.includes('image')) return toast.error("Vui lòng chọn file ảnh!");
    
    // Đã nâng giới hạn từ 5MB lên 10MB (10 * 1024 * 1024 bytes)
    // Đây là giới hạn tối đa thông thường của Cloudinary gói Free
    if (file.size > 10 * 1024 * 1024) {
      return toast.error("Ảnh quá lớn! Vui lòng chọn ảnh dưới 10MB.");
    }
    
    const url = await uploadImage(file);
    if (url) onChange(url);
  };

  return (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-2">{label}</label>
      <ImageSourcePicker
        disabled={isUploading}
        onFileSelected={processFile}
        onLibrarySelected={onChange}
      >
      {(open) => (
      <div
        className={`relative h-40 border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden group
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}
          ${isUploading ? 'pointer-events-none opacity-80' : ''}
        `}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
          }
        }}
        onClick={open}
      >
        {/* State 1: Đang Upload */}
        {isUploading ? (
          <div className="flex flex-col items-center text-blue-600 z-10">
            <Loader2 className="w-8 h-8 animate-spin mb-2" />
            <span className="text-xs font-bold">Đang tải lên...</span>
          </div>
        ) 
        
        /* State 2: Đã có ảnh */
        : value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt={label} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
              <UploadCloud className="w-8 h-8 mb-2" />
              <span className="text-xs font-bold px-4 text-center">Bấm để chọn từ máy hoặc thư viện web</span>
            </div>
          </>
        ) 
        
        /* State 3: Trống */
        : (
          <div className="flex flex-col items-center text-gray-400">
            <UploadCloud className={`w-8 h-8 mb-2 transition-colors ${isDragging ? 'text-blue-500' : 'text-gray-300'}`} />
            <span className="text-xs font-medium text-gray-500">Chọn nguồn ảnh</span>
          </div>
        )}

      </div>
      )}
      </ImageSourcePicker>

      {/* Input hiển thị URL cho phép copy hoặc chỉnh sửa tay */}
      <input 
        type="text" 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        placeholder="Hoặc dán URL ảnh vào đây..."
        className="w-full mt-2 border border-gray-200 rounded-md px-3 py-1.5 text-xs text-gray-500 font-mono focus:ring-1 focus:ring-blue-300 outline-none"
      />
    </div>
  );
}
