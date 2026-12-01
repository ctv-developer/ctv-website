"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Image as ImageIcon, Building2, Edit2, UploadCloud, X, Loader2 } from "lucide-react";
import { toast } from "sonner"; 
// 1. IMPORT HOOK CLOUDINARY VÀO ĐÂY
import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload";
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Partner = {
  id: string;
  name: string;
  logoUrl: string;
};

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [dragActive, setDragActive] = useState(false);

  // 2. GỌI HOOK RA SỬ DỤNG
  const { uploadImage, isUploading } = useCloudinaryUpload();

  const fetchPartners = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/partners`, {
        headers: {
            "ngrok-skip-browser-warning": "true", 
            "Authorization": `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setPartners(data);
      }
    } catch (error) {
      console.error("Lỗi khi tải đối tác:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !logoUrl) {
      return toast.error("Vui lòng nhập đầy đủ tên và logo đối tác!"); 
    }
    
    setIsSubmitting(true);
    try {
      const url = editingId ? `${API_URL}/admin/partners/${editingId}` : `${API_URL}/admin/partners`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('token')}`,
          "ngrok-skip-browser-warning": "true"
        },
        body: JSON.stringify({ name, logoUrl }),
      });

      if (res.ok) {
        toast.success(editingId ? "Cập nhật đối tác thành công!" : "Thêm đối tác thành công!");
        resetForm();
        fetchPartners();
      } else {
        toast.error("Có lỗi xảy ra. Vui lòng kiểm tra lại quyền Admin.");
      }
    } catch (error) {
      toast.error("Lỗi kết nối Server!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa đối tác này?")) return;
    try {
      const res = await fetch(`${API_URL}/admin/partners/${id}`, {
        method: "DELETE",
        headers: { 
          "Authorization": `Bearer ${localStorage.getItem('token')}`,
          "ngrok-skip-browser-warning": "true"
        }
      });
      if (res.ok) {
        toast.success("Đã xóa đối tác!");
        setPartners(partners.filter(p => p.id !== id));
      } else {
        toast.error("Không thể xóa đối tác này!");
      }
    } catch (error) {
      toast.error("Lỗi kết nối Server!");
    }
  };

  const handleEdit = (partner: Partner) => {
    setEditingId(partner.id);
    setName(partner.name);
    setLogoUrl(partner.logoUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setLogoUrl("");
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processImage(e.dataTransfer.files[0]);
    }
  };

  // 3. THAY ĐỔI LOGIC XỬ LÝ ẢNH SANG CLOUDINARY
  const processImage = async (file: File) => {
    if (!file.type.includes('image')) {
      return toast.error("Vui lòng chỉ tải lên file ảnh!");
    }
    
    // Gọi hook upload ảnh lên Cloudinary
    const uploadedUrl = await uploadImage(file);
    
    // Nếu upload thành công, gán link thật vào form
    if (uploadedUrl) {
        setLogoUrl(uploadedUrl); 
        toast.success("Đã nạp ảnh thành công, hãy bấm Lưu!");
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); 
    setLogoUrl("");
  };

  return (
    <div className="p-6 max-w-6xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Đối tác</h1>
        <p className="text-gray-500">Thêm, sửa, xóa logo các công ty đối tác hiển thị trên trang chủ.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* --- CỘT TRÁI: FORM THÊM / SỬA --- */}
        <div className="lg:col-span-1">
          <div className={`bg-white p-6 rounded-2xl shadow-sm border sticky top-6 transition-all ${editingId ? 'border-blue-400 shadow-blue-100' : 'border-gray-200'}`}>
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800">
                {editingId ? <Edit2 className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-blue-600" />} 
                {editingId ? "Sửa đối tác" : "Thêm đối tác"}
              </h2>
              {editingId && (
                <button type="button" onClick={resetForm} className="text-gray-400 hover:text-red-500 transition-colors" title="Hủy sửa">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tên công ty / Đối tác</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Building2 className="h-5 w-5 text-gray-400" />
                  </div>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all"
                    placeholder="VD: Tập đoàn Xăng dầu VN..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Logo đối tác (Upload hoặc Dán Link)</label>
                
                <ImageSourcePicker
                  disabled={isUploading}
                  onFileSelected={processImage}
                  onLibrarySelected={(url) => {
                    setLogoUrl(url);
                    toast.success("Đã chọn ảnh từ thư viện, hãy bấm Lưu!");
                  }}
                >
                {(open) => (
                <div
                  onClick={open}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer overflow-hidden
                    ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}
                    ${logoUrl ? 'py-6' : 'py-8'}
                    ${isUploading ? 'opacity-50 pointer-events-none' : ''}
                  `}
                >
                  {isUploading ? (
                    <div className="flex flex-col items-center text-blue-500 relative z-20">
                      <Loader2 className="w-8 h-8 animate-spin mb-2" />
                      <span className="text-sm font-semibold">Đang tải ảnh lên...</span>
                    </div>
                  ) : logoUrl ? (
                    <div className="flex flex-col items-center relative z-20">
                      <div className="relative group">
                         {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={logoUrl} alt="Preview" className="max-h-24 object-contain mb-3 rounded-lg shadow-sm bg-white p-2 border border-gray-100" />
                        
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute -top-3 -right-3 bg-red-100 text-red-600 hover:bg-red-500 hover:text-white rounded-full p-1.5 transition-colors shadow-sm z-30 opacity-0 group-hover:opacity-100"
                          title="Gỡ ảnh này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-xs text-blue-600 font-semibold underline mt-1">Bấm hoặc kéo file khác để đổi ảnh</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center pointer-events-none relative z-20">
                      <UploadCloud className={`w-10 h-10 mb-2 transition-colors ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} />
                      <p className="text-sm font-semibold text-gray-700">Kéo thả ảnh logo vào đây</p>
                      <p className="text-xs text-gray-500 mt-1">hoặc click để chọn file từ máy</p>
                    </div>
                  )}
                </div>
                )}
                </ImageSourcePicker>

                {/* Ô DÁN LINK THỦ CÔNG */}
                <div className="mt-3 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ImageIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input 
                    type="text" 
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2 text-sm bg-transparent border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Hoặc dán trực tiếp link URL ảnh vào đây..."
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                {editingId && (
                  <button type="button" onClick={resetForm} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-colors">
                    Hủy
                  </button>
                )}
                <button 
                  type="submit" 
                  disabled={isSubmitting || isUploading}
                  className={`flex-[2] text-white font-bold py-3 rounded-xl transition-colors flex justify-center items-center gap-2
                    ${editingId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'}
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin"/> : null}
                  {editingId ? "Lưu thay đổi" : "Thêm đối tác"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* --- CỘT PHẢI: DANH SÁCH ĐỐI TÁC --- */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6 text-gray-800">Danh sách hiện tại ({partners.length})</h2>
            
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin mb-3 text-blue-500"/>
                <span>Đang tải dữ liệu...</span>
              </div>
            ) : partners.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {partners.map((partner) => (
                  <div key={partner.id} className={`flex items-center justify-between p-4 border rounded-xl hover:shadow-md transition-all group ${editingId === partner.id ? 'border-blue-400 bg-blue-50/30' : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'}`}>
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-16 h-12 bg-white rounded flex items-center justify-center p-1 border border-gray-100 shadow-sm shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={partner.logoUrl} alt={partner.name} className="max-w-full max-h-full object-contain" />
                      </div>
                      <span className="font-semibold text-gray-800 line-clamp-2">{partner.name}</span>
                    </div>
                    
                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(partner)}
                        className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Sửa đối tác"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(partner.id)}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xóa đối tác"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500 flex flex-col items-center">
                <Building2 className="w-12 h-12 mb-3 text-gray-300"/>
                <p>Chưa có đối tác nào.<br/>Hãy thêm đối tác ở form bên trái.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
