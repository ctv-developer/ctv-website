"use client";

import { useState, useEffect } from "react";
import { Trash2, Plus, Loader2, Pencil, X, MapPin, Store, Building2, Map, UploadCloud, ImageIcon, Phone, GripVertical } from "lucide-react";
import { toast } from "sonner"; 
import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload";
import ImageSourcePicker from "@/components/common/ImageSourcePicker";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"; // Nhúng thư viện Kéo thả

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Location = {
  id: string;
  name: string;
  address: string;
  phone: string;
  mapEmbedCode: string;
  type: 'HEADQUARTER' | 'STORE' | 'AGENCY'| 'WAREHOUSE'; 
  img?: string; 
  order?: number; // Thêm trường order để đồng bộ UI
};

export default function AdminLocations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [isUpdatingOrder, setIsUpdatingOrder] = useState(false); // Trạng thái khi đang lưu vị trí
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { uploadImage, isUploading } = useCloudinaryUpload();

  const [formData, setFormData] = useState<{
      name: string;
      address: string;
      phone: string;
      mapEmbedCode: string;
      type: 'HEADQUARTER' | 'STORE' | 'AGENCY' | 'WAREHOUSE';
      img: string; 
  }>({
    name: "", address: "", phone: "", mapEmbedCode: "", type: "STORE", img: "" 
  });

  const fetchLocations = async () => {
    const token = localStorage.getItem("token");
    try {
        const res = await fetch(`${API_URL}/admin/locations`, {
            headers: { 
                "Authorization": `Bearer ${token}`,
                "ngrok-skip-browser-warning": "true" 
            }
        });
        if (res.ok) {
            let data: Location[] = await res.json();
            // Đảm bảo danh sách được sắp xếp theo order từ nhỏ đến lớn
            data.sort((a, b) => (a.order || 0) - (b.order || 0));
            setLocations(data);
        }
    } catch (error) {
        console.error("Lỗi tải danh sách:", error);
    }
  };

  useEffect(() => { fetchLocations(); }, []);

  const handleSubmit = async () => {
    if (!formData.name) return toast.error("Vui lòng nhập Tên địa điểm!");
    setLoading(true);

    let cleanSrc = formData.mapEmbedCode;
    const srcMatch = formData.mapEmbedCode.match(/src="([^"]+)"/);
    if (srcMatch && srcMatch[1]) cleanSrc = srcMatch[1]; 

    const token = localStorage.getItem("token");
    const isEditing = editingId !== null;
    const url = isEditing ? `${API_URL}/admin/locations/${editingId}` : `${API_URL}/admin/locations`;
    const method = isEditing ? "PUT" : "POST";
    const payload: any = { ...formData, mapEmbedCode: cleanSrc };
    if (!isEditing) {
        payload.order = locations.length;
    }

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
                "ngrok-skip-browser-warning": "true" 
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            toast.success(isEditing ? "Cập nhật thành công!" : "Thêm mới thành công!");
            resetForm(); 
            fetchLocations();
        } else {
            toast.error("Lỗi khi lưu vào Database");
        }
    } catch (e) {
        toast.error("Lỗi kết nối Server");
    } finally {
        setLoading(false);
    }
  };

  const resetForm = () => {
      setFormData({ name: "", address: "", phone: "", mapEmbedCode: "", type: "STORE", img: "" });
      setEditingId(null);
  };

  const handleEdit = (loc: Location) => {
      setFormData({
          name: loc.name,
          address: loc.address,
          phone: loc.phone || "",
          mapEmbedCode: loc.mapEmbedCode || "",
          type: loc.type || "STORE", 
          img: loc.img || "" 
      });
      setEditingId(loc.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
      if(!confirm("Bạn có chắc chắn muốn xóa?")) return;
      await deleteApi(id);
      fetchLocations();
      toast.success("Đã xóa!");
  }

  const handleDeleteSelected = async () => {
      if(selectedIds.length === 0) return;
      if(!confirm(`Bạn có chắc muốn xóa ${selectedIds.length} địa điểm đã chọn?`)) return;

      setLoading(true);
      for (const id of selectedIds) await deleteApi(id);
      setLoading(false);
      
      setSelectedIds([]);
      fetchLocations();
      toast.success("Đã xóa các mục đã chọn!");
  }

  const deleteApi = async (id: string) => {
      const token = localStorage.getItem("token");
      await fetch(`${API_URL}/admin/locations/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${token}`, "ngrok-skip-browser-warning": "true" }
      });
  }

  const toggleSelect = (id: string) => {
      if (selectedIds.includes(id)) setSelectedIds(selectedIds.filter(item => item !== id));
      else setSelectedIds([...selectedIds, id]);
  };

  const toggleSelectAll = () => {
      if (selectedIds.length === locations.length) setSelectedIds([]);
      else setSelectedIds(locations.map(l => l.id));
  };

  const getTypeBadge = (type: string) => {
      switch (type) {
          case 'HEADQUARTER':
              return <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold border border-red-200"><Map className="w-3 h-3"/> Trụ sở</span>;
          case 'AGENCY':
              return <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-bold border border-orange-200"><Building2 className="w-3 h-3"/> Đại lý</span>;
              case 'WAREHOUSE':
                return <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-bold border border-orange-200"><Building2 className="w-3 h-3"/>Kho hàng</span>;
          default:
              return <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold border border-blue-200"><Store className="w-3 h-3"/> Cửa hàng</span>;
      }
  }

  // --- LOGIC XỬ LÝ KÉO THẢ ---
  const handleDragEnd = async (result: DropResult) => {
      if (!result.destination) return; // Kéo ra ngoài vùng quy định thì hủy
      
      const sourceIndex = result.source.index;
      const destinationIndex = result.destination.index;
      
      if (sourceIndex === destinationIndex) return; // Không thay đổi vị trí

      // Cập nhật UI ngay lập tức cho mượt
      const newLocations = Array.from(locations);
      const [movedItem] = newLocations.splice(sourceIndex, 1);
      newLocations.splice(destinationIndex, 0, movedItem);
      
      // Update lại biến order trên UI
      const reorderedLocations = newLocations.map((item, index) => ({ ...item, order: index }));
      setLocations(reorderedLocations);
      
      // Gửi mảng ID đã sắp xếp xuống Server
      setIsUpdatingOrder(true);
      const orderedIds = reorderedLocations.map(l => l.id);
      
      try {
          const token = localStorage.getItem("token");
          const res = await fetch(`${API_URL}/admin/locations/action/reorder`, {
              method: "PUT",
              headers: { 
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${token}` 
              },
              body: JSON.stringify(orderedIds)
          });
          
          if (!res.ok) throw new Error();
          toast.success("Đã cập nhật vị trí hiển thị!");
      } catch (error) {
          toast.error("Lỗi khi lưu vị trí mới!");
          fetchLocations(); // Khôi phục UI nếu API lỗi
      } finally {
          setIsUpdatingOrder(false);
      }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-blue-900">Quản lý Hệ thống</h1>
        
        {selectedIds.length > 0 && (
            <button onClick={handleDeleteSelected} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md shadow flex items-center gap-2 transition-all">
                <Trash2 className="w-4 h-4"/> Xóa ({selectedIds.length}) mục
            </button>
        )}
      </div>

      {/* --- FORM (THÊM / SỬA) --- */}
      <div className={`p-6 md:p-8 rounded-xl shadow-sm border transition-colors ${editingId ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center justify-between mb-8 border-b pb-4">
             <div className={`flex items-center gap-2 font-bold text-xl ${editingId ? 'text-yellow-700' : 'text-blue-700'}`}>
                {editingId ? <Pencil className="w-6 h-6"/> : <Plus className="w-6 h-6"/>} 
                {editingId ? "Cập nhật thông tin" : "Thêm địa điểm mới"}
             </div>
             {editingId && (
                 <button onClick={resetForm} className="text-sm font-bold text-gray-500 hover:text-red-500 flex items-center gap-1 bg-white px-4 py-2 rounded-lg border shadow-sm transition-all hover:bg-red-50 hover:border-red-200">
                     <X className="w-4 h-4"/> Hủy bỏ
                 </button>
             )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cột Trái */}
            <div className="lg:col-span-8 space-y-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Loại địa điểm <span className="text-red-500">*</span></label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <button onClick={() => setFormData({...formData, type: 'HEADQUARTER'})} className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.type === 'HEADQUARTER' ? 'bg-red-50 border-red-500 text-red-700 ring-2 ring-red-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}><Map className="w-4 h-4"/> Trụ sở chính</button>
                        <button onClick={() => setFormData({...formData, type: 'STORE'})} className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.type === 'STORE' ? 'bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}><Store className="w-4 h-4"/> Cửa hàng</button>
                        <button onClick={() => setFormData({...formData, type: 'AGENCY'})} className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.type === 'AGENCY' ? 'bg-orange-50 border-orange-500 text-orange-700 ring-2 ring-orange-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}><Building2 className="w-4 h-4"/> Đại lý ủy quyền</button>
                    <button onClick={() => setFormData({...formData, type: 'WAREHOUSE'})} className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.type === 'WAREHOUSE' ? 'bg-orange-50 border-orange-500 text-orange-700 ring-2 ring-orange-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}><Building2 className="w-4 h-4"/> Kho hàng</button>
                    
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tên hiển thị <span className="text-red-500">*</span></label>
                        <input className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="VD: Tổng kho miền Bắc..." value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                        <input className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="098..." value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ chi tiết</label>
                    <input className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội..." value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mã nhúng bản đồ (Google Map Embed) <span className="text-gray-400 font-normal italic">(Tùy chọn)</span></label>
                    <div className="flex flex-col gap-2">
                        <textarea rows={3} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-xs bg-gray-50 leading-relaxed" placeholder='<iframe src="https://www.google.com/maps/embed?..."></iframe>' value={formData.mapEmbedCode} onChange={e => setFormData({...formData, mapEmbedCode: e.target.value})} />
                        <p className="text-xs text-gray-500">Vào Google Maps {"->"} Chia sẻ {"->"} Nhúng bản đồ {"->"} Sao chép HTML dán vào đây.</p>
                    </div>
                </div>
            </div>

            {/* Cột Phải */}
            <div className="lg:col-span-4 flex flex-col">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Ảnh mặt tiền (Dán link hoặc Upload)</label>
                <ImageSourcePicker
                    disabled={isUploading}
                    onFileSelected={async (file) => {
                        const imageUrl = await uploadImage(file);
                        if (imageUrl) setFormData((current) => ({...current, img: imageUrl}));
                    }}
                    onLibrarySelected={(url) => setFormData((current) => ({...current, img: url}))}
                >
                {(open) => (
                <div onClick={open} className={`relative group rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 transition-all text-center flex flex-col items-center justify-center p-6 flex-1 cursor-pointer min-h-[220px] ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {formData.img ? (
                        <div className="relative w-full h-full min-h-[180px]">
                            <img src={formData.img} alt="preview" className="w-full h-full absolute inset-0 object-cover rounded-lg border-2 border-white shadow-sm"/>
                            <div className="absolute inset-0 bg-black/50 rounded-lg flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white">
                                <UploadCloud className="w-8 h-8 mb-2"/>
                                <span className="text-sm font-bold">Chọn ảnh khác</span>
                            </div>
                        </div>
                    ) : (
                        <div className="py-4">
                            <div className="bg-white p-3 rounded-full shadow-sm w-fit mx-auto mb-3">
                                {isUploading ? <Loader2 className="w-6 h-6 text-blue-500 animate-spin"/> : <ImageIcon className="w-6 h-6 text-blue-500" />}
                            </div>
                            <p className="text-sm font-medium text-gray-600">{isUploading ? "Đang xử lý..." : <>Bấm để chọn ảnh <span className="text-blue-600">từ máy hoặc thư viện web</span></>}</p>
                        </div>
                    )}
                </div>
                )}
                </ImageSourcePicker>
                <div className="mt-4 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><ImageIcon className="h-4 w-4 text-gray-400" /></div>
                    <input type="text" placeholder="Hoặc dán URL ảnh vào đây..." className="block w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.img} onChange={e => setFormData({...formData, img: e.target.value})} />
                </div>
            </div>

            {/* Nút lưu */}
            <div className="lg:col-span-12 pt-4 border-t">
                <button onClick={handleSubmit} disabled={loading} className={`w-full md:w-auto text-white font-bold py-3.5 px-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-50 shadow-md hover:shadow-lg ${editingId ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                    {loading ? <Loader2 className="animate-spin mr-2"/> : (editingId ? <Pencil className="mr-2 w-5 h-5"/> : <Plus className="mr-2 w-5 h-5"/>)} 
                    {editingId ? "Lưu thay đổi địa điểm" : "Thêm địa điểm này"}
                </button>
            </div>
        </div>
      </div>

      {/* --- DANH SÁCH BẢNG KÉO THẢ --- */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
        {isUpdatingOrder && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
        )}
        
        {/* Tiêu đề bảng */}
        <div className="grid grid-cols-12 gap-4 p-4 bg-gray-100 border-b text-xs text-gray-700 uppercase font-bold items-center text-left min-w-[700px]">
            <div className="col-span-1 text-center w-10">Xếp</div>
            <div className="col-span-1 text-center w-10">
                <input type="checkbox" className="w-4 h-4 rounded cursor-pointer" checked={locations.length > 0 && selectedIds.length === locations.length} onChange={toggleSelectAll}/>
            </div>
            <div className="col-span-2">Ảnh</div>
            <div className="col-span-3">Tên & Phân loại</div>
            <div className="col-span-3">Địa chỉ & Liên hệ</div>
            <div className="col-span-1 text-center">Map</div>
            <div className="col-span-1 text-right">Thao tác</div>
        </div>

        {/* Khung chứa các item kéo thả */}
        {locations.length === 0 ? (
             <div className="p-12 text-center text-gray-500 border-dashed border-2 border-gray-200 m-4 rounded-xl">
                 <MapPin className="w-8 h-8 text-gray-300 mx-auto mb-2"/>
                 Chưa có dữ liệu nào được thêm vào.
             </div>
        ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="locations-list">
                    {(provided) => (
                        <div {...provided.droppableProps} ref={provided.innerRef} className="divide-y divide-gray-100">
                            {locations.map((loc, index) => (
                                <Draggable key={loc.id} draggableId={loc.id} index={index}>
                                    {(provided, snapshot) => (
                                        <div 
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            className={`min-w-[700px] grid grid-cols-12 gap-4 p-4 items-center bg-white hover:bg-gray-50 transition-colors ${snapshot.isDragging ? 'shadow-xl ring-2 ring-blue-400 z-50 rounded-lg' : ''} ${selectedIds.includes(loc.id) ? 'bg-blue-50/50' : ''}`}
                                        >
                                            {/* Cột 1: Tay cầm kéo thả */}
                                            <div className="col-span-1 flex justify-center items-center w-10">
                                                <div {...provided.dragHandleProps} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded cursor-grab active:cursor-grabbing transition-colors" title="Kéo để thay đổi vị trí hiển thị">
                                                    <GripVertical className="w-5 h-5"/>
                                                </div>
                                            </div>

                                            {/* Cột 2: Checkbox */}
                                            <div className="col-span-1 flex justify-center w-10">
                                                <input type="checkbox" className="w-4 h-4 rounded cursor-pointer" checked={selectedIds.includes(loc.id)} onChange={() => toggleSelect(loc.id)} />
                                            </div>

                                            {/* Cột 3: Ảnh */}
                                            <div className="col-span-2">
                                                <div className="w-16 h-12 bg-gray-100 rounded-md border shadow-sm overflow-hidden flex items-center justify-center">
                                                    {loc.img ? (
                                                        <img src={loc.img} alt={loc.name} className="w-full h-full object-cover"/>
                                                    ) : (
                                                        <ImageIcon className="w-5 h-5 text-gray-300" />
                                                    )}
                                                </div>
                                            </div>

                                            {/* Cột 4: Tên */}
                                            <div className="col-span-3">
                                                <div className="font-bold text-gray-900 text-base mb-1.5 truncate">{loc.name}</div>
                                                {getTypeBadge(loc.type)}
                                            </div>

                                            {/* Cột 5: Địa chỉ */}
                                            <div className="col-span-3">
                                                <div className="flex flex-col gap-1.5 truncate pr-2">
                                                    {loc.address && <span className="flex items-center gap-1.5 text-gray-600 truncate" title={loc.address}><MapPin className="w-3.5 h-3.5 shrink-0 text-red-400"/> <span className="truncate">{loc.address}</span></span>}
                                                    {loc.phone && <span className="flex items-center gap-1.5 text-gray-600 font-medium"><Phone className="w-3.5 h-3.5 shrink-0 text-green-500"/> {loc.phone}</span>}
                                                </div>
                                            </div>

                                            {/* Cột 6: Map */}
                                            <div className="col-span-1 text-center">
                                                {loc.mapEmbedCode ? (
                                                    <span className="inline-flex items-center text-green-600 bg-green-50 p-1.5 rounded-md border border-green-200" title="Đã có bản đồ">
                                                        <Map className="w-4 h-4"/>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center text-gray-400 bg-gray-100 p-1.5 rounded-md border border-gray-200" title="Chưa có bản đồ">
                                                        <X className="w-4 h-4"/>
                                                    </span>
                                                )}
                                            </div>

                                            {/* Cột 7: Thao tác */}
                                            <div className="col-span-1 flex justify-end gap-1">
                                                <button className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-100 rounded-lg transition-colors" onClick={() => handleEdit(loc)} title="Sửa"><Pencil className="w-4 h-4"/></button>
                                                <button className="text-red-500 hover:text-red-700 p-2 hover:bg-red-100 rounded-lg transition-colors" onClick={() => handleDelete(loc.id)} title="Xóa"><Trash2 className="w-4 h-4"/></button>
                                            </div>
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
        )}
      </div>
    </div>
  );
}
