"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Save, Plus, Trash2, Pencil, X, Video, BarChart3, 
  Users, Layers, Target, ImageIcon, AlignLeft, Image as ImgIcon, Type 
} from "lucide-react";
import { toast } from "sonner"; 
import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload";
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

type BoardMember = {
  id?: string;
  name: string;
  position: string;
  image: string;
  bio: string;
};

export default function AdminAboutPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'general' | 'stats' | 'core_values' | 'org_chart' | 'members'>('general');
  const [loading, setLoading] = useState(false);

  const { uploadImage, isUploading } = useCloudinaryUpload();

  // --- STATES CHO DỮ LIỆU ABOUT US ---
  const [mainTitle, setMainTitle] = useState(""); 
  const [aboutSubtitle, setAboutSubtitle] = useState(""); 
  const [aboutTitle, setAboutTitle] = useState(""); 
  const [introText, setIntroText] = useState("");
  const [mainImg, setMainImg] = useState("");
  const [youtubeLink, setYoutubeLink] = useState("");
  const [bannerImg, setBannerImg] = useState("");
  
  const [bannerType, setBannerType] = useState<"image" | "video">("image");

  const [expYears, setExpYears] = useState("");
  const [storesCount, setStoresCount] = useState("");
  const [partnersCount, setPartnersCount] = useState("");
  
  const [visionText, setVisionText] = useState("");
  const [missionText, setMissionText] = useState("");
  const [ambitionText, setAmbitionText] = useState("");

  const [departments, setDepartments] = useState<string[]>([]);
  
  // STATES CHO SƠ ĐỒ TỔ CHỨC
  const [orgChartType, setOrgChartType] = useState<"list" | "image">("image");
  const [orgChartImg, setOrgChartImg] = useState("");

  // --- STATES CHO MEMBERS ---
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState({ name: "", position: "", image: "", bio: "" });

  const getAuthHeaders = () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) {
          toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
          router.push("/login");
          throw new Error("Không tìm thấy Token");
      }
      return { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${token}`, 
          "ngrok-skip-browser-warning": "true" 
      };
  };

  useEffect(() => {
    fetchAboutUs();
    fetchMembers();
  }, []);

  const fetchAboutUs = async () => {
    try {
      const res = await fetch(`${API_URL}/public/about`, { headers: { "ngrok-skip-browser-warning": "true" } });
      if (res.ok) {
        const data = await res.json();
        
        setMainTitle(data.mainTitle || "Công ty cổ phần thương mại và dịch vụ CTV");
        setAboutSubtitle(data.aboutSubtitle || "Về chúng tôi");
        setAboutTitle(data.aboutTitle || "Khẳng định vị thế thương hiệu");
        setIntroText(data.introText || "Công ty Cổ phần Thương mại và Dịch vụ CTV được thành lập với sứ mệnh cung cấp các giải pháp năng lượng tối ưu...");
        setMainImg(data.mainImg || "");
        setYoutubeLink(data.youtubeLink || "");
        setBannerImg(data.bannerImg || "");
        
        setBannerType(data.youtubeLink ? "video" : "image");
        
        setExpYears(data.expYears || "12");
        setStoresCount(data.storesCount || "50+");
        setPartnersCount(data.partnersCount || "100+");
        
        setVisionText(data.visionText || "");
        setMissionText(data.missionText || "");
        setAmbitionText(data.ambitionText || "");

        setDepartments(data.orgDepartments || ["Phòng Tài Chính", "Phòng Kinh Doanh", "Phòng Hành Chính"]);
        
        // Load data sơ đồ từ DB
        setOrgChartType(data.orgChartType || "image");
        setOrgChartImg(data.orgChartImg || "");
      }
    } catch (err) { console.error("Lỗi fetch about us:", err); }
  };

  const fetchMembers = async () => {
    try {
      const res = await fetch(`${API_URL}/public/board-members`, { headers: { "ngrok-skip-browser-warning": "true" } });
      if (res.ok) setMembers(await res.json());
    } catch (err) { console.error("Lỗi fetch members:", err); }
  };

  // 👉 HÀM LƯU NÀY LÀ QUAN TRỌNG NHẤT (ĐÃ CHUẨN HÓA 100%)
  const handleSaveConfigs = async () => {
    setLoading(true);
    try {
      const payload = {
          mainTitle, 
          aboutSubtitle, 
          aboutTitle, 
          introText, 
          mainImg, 
          bannerImg,
          youtubeLink: bannerType === "video" ? youtubeLink : "", 
          expYears, 
          storesCount, 
          partnersCount, 
          visionText, 
          missionText, 
          ambitionText,
          orgDepartments: departments.filter(d => d.trim() !== ""),
          orgChartType: "image",
          orgChartImg: orgChartImg
      };

     

      const res = await fetch(`${API_URL}/admin/about`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload)
      });
      
      if (res.ok) {
          toast.success("Đã lưu toàn bộ nội dung thành công!");
      } else if (res.status === 403 || res.status === 401) {
          toast.error("Lỗi bảo mật (403). Vui lòng đăng nhập lại!");
          router.push("/login");
      } else {
          toast.error("Lưu thất bại, có lỗi xảy ra từ máy chủ");
      }
    } catch (err: any) {
      if (err.message !== "Không tìm thấy Token") toast.error("Lỗi kết nối tới Server");
    } finally {
      setLoading(false);
    }
  };

  const updateDepartment = (index: number, val: string) => {
      const newDepts = [...departments];
      newDepts[index] = val;
      setDepartments(newDepts);
  };
  const removeDepartment = (index: number) => {
      setDepartments(departments.filter((_, i) => i !== index));
  };
  const addDepartment = () => setDepartments([...departments, ""]);

  const handleSaveMember = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!memberForm.name || !memberForm.position) return alert("Vui lòng nhập Tên và Chức vụ");
      setLoading(true);
      const isEditing = editingMemberId !== null;
      const url = isEditing ? `${API_URL}/admin/board-members/${editingMemberId}` : `${API_URL}/admin/board-members`;
      
      try {
          const res = await fetch(url, {
              method: isEditing ? "PUT" : "POST",
              headers: getAuthHeaders(),
              body: JSON.stringify(memberForm)
          });
          if (res.ok) {
              toast.success(isEditing ? "Cập nhật thành công" : "Thêm nhân sự thành công");
              resetMemberForm();
              fetchMembers();
          } else toast.error("Lỗi phân quyền (403).");
      } catch (err: any) {
          if (err.message !== "Không tìm thấy Token") toast.error("Lỗi kết nối Server");
      } finally { setLoading(false); }
  };

  const handleDeleteMember = async (id: string) => {
      if(!confirm("Bạn có chắc muốn xóa nhân sự này?")) return;
      try {
          const res = await fetch(`${API_URL}/admin/board-members/${id}`, { method: "DELETE", headers: getAuthHeaders() });
          if (res.ok) { toast.success("Đã xóa!"); fetchMembers(); } 
          else toast.error("Lỗi xóa nhân sự");
      } catch (err: any) { }
  }

  const editMember = (m: BoardMember) => {
      setMemberForm({ name: m.name, position: m.position, image: m.image, bio: m.bio });
      setEditingMemberId(m.id || null);
  }
  const resetMemberForm = () => {
      setMemberForm({ name: "", position: "", image: "", bio: "" });
      setEditingMemberId(null);
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
         <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-1">Quản lý Trang Giới Thiệu</h1>
            <p className="text-gray-500 text-sm">Kiểm soát toàn bộ nội dung, hình ảnh, thông số trên trang About Us.</p>
         </div>
      </div>

      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
          <TabButton active={activeTab === 'general'} onClick={() => setActiveTab('general')} icon={<AlignLeft className="w-4 h-4"/>} label="Giới thiệu & Banner" />
          <TabButton active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon={<BarChart3 className="w-4 h-4"/>} label="Số liệu hoạt động" />
          <TabButton active={activeTab === 'core_values'} onClick={() => setActiveTab('core_values')} icon={<Target className="w-4 h-4"/>} label="Giá trị cốt lõi" />
          <TabButton active={activeTab === 'org_chart'} onClick={() => setActiveTab('org_chart')} icon={<Layers className="w-4 h-4"/>} label="Sơ đồ tổ chức" />
          <TabButton active={activeTab === 'members'} onClick={() => setActiveTab('members')} icon={<Users className="w-4 h-4"/>} label="Ban Lãnh Đạo" />
      </div>

      {activeTab === 'general' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-8 max-w-4xl animate-in fade-in">
              <div className="space-y-5">
                  <h3 className="text-lg font-bold border-b pb-2 flex items-center gap-2"><ImageIcon className="w-5 h-5 text-blue-500"/> Banner Nền Trên Cùng (Header)</h3>
                  
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Tiêu đề lớn (Banner)</label>
                      <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold" placeholder="Công ty cổ phần..." value={mainTitle} onChange={(e) => setMainTitle(e.target.value)} />
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <label className="block text-sm font-bold text-gray-700 mb-3">Tùy chọn nền hiển thị</label>
                      <div className="flex flex-wrap gap-4">
                          <label className={`flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all flex-1 ${bannerType === 'image' ? 'border-blue-500 bg-blue-50/50' : 'border-transparent bg-white hover:bg-gray-100 shadow-sm'}`}>
                              <input type="radio" name="bannerType" checked={bannerType === 'image'} onChange={() => setBannerType('image')} className="w-4 h-4 text-blue-600 focus:ring-blue-500" />
                              <span className="font-bold text-sm text-gray-800">Dùng Hình Ảnh tĩnh</span>
                          </label>
                          <label className={`flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all flex-1 ${bannerType === 'video' ? 'border-red-500 bg-red-50/50' : 'border-transparent bg-white hover:bg-gray-100 shadow-sm'}`}>
                              <input type="radio" name="bannerType" checked={bannerType === 'video'} onChange={() => setBannerType('video')} className="w-4 h-4 text-red-600 focus:ring-red-500" />
                              <span className="font-bold text-sm text-gray-800 flex items-center gap-1"><Video className="w-4 h-4 text-red-500"/> Dùng Video YouTube</span>
                          </label>
                      </div>
                  </div>

                  {bannerType === 'video' && (
                      <div className="animate-in fade-in slide-in-from-top-2">
                          <label className="block text-sm font-bold text-gray-700 mb-2">Link Video YouTube (Sẽ tự động phát làm nền)</label>
                          <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-red-500 bg-red-50/30" placeholder="https://www.youtube.com/watch?v=..." value={youtubeLink} onChange={(e) => setYoutubeLink(e.target.value)} />
                      </div>
                  )}

                  <div className="animate-in fade-in slide-in-from-top-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">{bannerType === 'video' ? 'Ảnh nền dự phòng (Hiển thị tạm khi chờ load Video)' : 'Ảnh Nền Banner (Upload hoặc Dán Link)'}</label>
                      
                      <input 
                          type="text" 
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 mb-3 text-sm bg-white" 
                          placeholder="Dán link ảnh (nếu có) vào đây..." 
                          value={bannerImg} 
                          onChange={(e) => setBannerImg(e.target.value)} 
                      />

                      <ImageSourcePicker
                          disabled={isUploading}
                          onFileSelected={async (file) => {
                              const imageUrl = await uploadImage(file);
                              if (imageUrl) setBannerImg(imageUrl);
                          }}
                          onLibrarySelected={setBannerImg}
                      >
                      {(open) => (
                      <div onClick={open} className={`relative group rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 transition-all text-center flex flex-col items-center justify-center p-6 cursor-pointer ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                          {bannerImg ? (
                              <div className="relative w-full h-40 mx-auto">
                                  <img src={bannerImg} alt="Preview Banner" className="w-full h-full object-cover rounded-lg border-2 border-white shadow-sm"/>
                                  <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <span className="text-white text-sm font-bold">Đổi ảnh Banner</span>
                                  </div>
                              </div>
                          ) : (
                              <div className="py-4">
                                  <div className="bg-white p-3 rounded-full shadow-sm w-fit mx-auto mb-3">
                                      {isUploading ? (
                                          <svg className="w-6 h-6 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                      ) : (
                                          <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                      )}
                                  </div>
                                  <p className="text-sm font-medium text-gray-600">
                                      {isUploading ? "Đang xử lý..." : <>Bấm để chọn ảnh <span className="text-blue-600">từ máy hoặc thư viện web</span></>}
                                  </p>
                              </div>
                          )}
                          
                      </div>
                      )}
                      </ImageSourcePicker>
                  </div>
              </div>

              <div className="space-y-4 pt-6 border-t">
                  <h3 className="text-lg font-bold border-b pb-2 flex items-center gap-2"><Type className="w-5 h-5 text-blue-600"/> Phần Giới thiệu công ty</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Tiêu đề phụ (Màu xanh nhỏ)</label>
                          <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Về chúng tôi" value={aboutSubtitle} onChange={(e) => setAboutSubtitle(e.target.value)} />
                      </div>
                      <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Tiêu đề chính giới thiệu</label>
                          <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold" placeholder="Hơn 12 năm khẳng định..." value={aboutTitle} onChange={(e) => setAboutTitle(e.target.value)} />
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Đoạn văn giới thiệu chi tiết</label>
                      <textarea rows={5} className="w-full p-4 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 leading-relaxed text-gray-700" 
                          placeholder="Nhập lời giới thiệu..." value={introText} onChange={(e) => setIntroText(e.target.value)}>
                      </textarea>
                  </div>
                  
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2"><ImgIcon className="w-4 h-4 text-orange-500"/> Hình ảnh minh họa (Upload hoặc Dán Link)</label>
                      
                      <input 
                          type="text" 
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 mb-3 text-sm bg-white max-w-md" 
                          placeholder="Dán link ảnh (nếu có) vào đây..." 
                          value={mainImg} 
                          onChange={(e) => setMainImg(e.target.value)} 
                      />

                      <ImageSourcePicker
                          disabled={isUploading}
                          onFileSelected={async (file) => {
                              const imageUrl = await uploadImage(file);
                              if (imageUrl) setMainImg(imageUrl);
                          }}
                          onLibrarySelected={setMainImg}
                      >
                      {(open) => (
                      <div onClick={open} className={`relative group rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 transition-all text-center flex flex-col items-center justify-center p-6 cursor-pointer max-w-md ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                          {mainImg ? (
                              <div className="relative w-full h-48 mx-auto">
                                  <img src={mainImg} alt="Preview Main" className="w-full h-full object-cover rounded-lg border-2 border-white shadow-sm"/>
                                  <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <span className="text-white text-sm font-bold">Đổi ảnh minh họa</span>
                                  </div>
                              </div>
                          ) : (
                              <div className="py-4">
                                  <div className="bg-white p-3 rounded-full shadow-sm w-fit mx-auto mb-3">
                                      {isUploading ? (
                                          <svg className="w-6 h-6 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                      ) : (
                                          <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                      )}
                                  </div>
                                  <p className="text-sm font-medium text-gray-600">
                                      {isUploading ? "Đang xử lý..." : <>Bấm để chọn ảnh <span className="text-blue-600">từ máy hoặc thư viện web</span></>}
                                  </p>
                              </div>
                          )}
                          
                      </div>
                      )}
                      </ImageSourcePicker>
                  </div>
              </div>

              <SaveConfigButton onClick={handleSaveConfigs} loading={loading} />
          </div>
      )}

      {activeTab === 'stats' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6 max-w-4xl animate-in fade-in">
              <h3 className="text-lg font-bold border-b pb-2 mb-4">Các con số nổi bật</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Năm kinh nghiệm</label>
                      <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-center font-bold text-xl text-blue-600 bg-blue-50" placeholder="VD: 12" value={expYears} onChange={(e) => setExpYears(e.target.value)} />
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Số cửa hàng</label>
                      <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-center font-bold text-xl text-blue-600 bg-blue-50" placeholder="VD: 50+" value={storesCount} onChange={(e) => setStoresCount(e.target.value)} />
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Số đối tác</label>
                      <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-center font-bold text-xl text-blue-600 bg-blue-50" placeholder="VD: 100+" value={partnersCount} onChange={(e) => setPartnersCount(e.target.value)} />
                  </div>
              </div>
              <SaveConfigButton onClick={handleSaveConfigs} loading={loading} />
          </div>
      )}

      {activeTab === 'core_values' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6 max-w-4xl animate-in fade-in">
              <h3 className="text-lg font-bold border-b pb-2 mb-4">Tầm nhìn - Sứ mệnh - Hoài bão</h3>
              <div><label className="block text-sm font-bold text-blue-700 mb-2">Tầm Nhìn</label><textarea rows={3} className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-blue-50/50" value={visionText} onChange={e => setVisionText(e.target.value)}></textarea></div>
              <div><label className="block text-sm font-bold text-red-600 mb-2">Sứ Mệnh</label><textarea rows={3} className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-red-500 bg-red-50/50" value={missionText} onChange={e => setMissionText(e.target.value)}></textarea></div>
              <div><label className="block text-sm font-bold text-slate-800 mb-2">Hoài bão</label><textarea rows={3} className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-slate-500 bg-slate-50" value={ambitionText} onChange={e => setAmbitionText(e.target.value)}></textarea></div>
              <SaveConfigButton onClick={handleSaveConfigs} loading={loading} />
          </div>
      )}

      {activeTab === 'org_chart' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6 max-w-4xl animate-in fade-in">
              <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-lg font-bold">Cấu hình Sơ đồ tổ chức bằng Hình Ảnh</h3>
              </div>

              {/* BẮT ĐẦU ẨN PHẦN TẠO SƠ ĐỒ BẰNG CHỮ (Code gốc vẫn nằm nguyên ở đây nếu cần dùng lại)
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6">
                  <label className="block text-sm font-bold text-gray-700 mb-3">Chọn kiểu hiển thị sơ đồ ngoài trang chủ</label>
                  <div className="flex flex-wrap gap-4">
                      <label className={`flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all flex-1 ${orgChartType === 'list' ? 'border-blue-500 bg-blue-50/50' : 'border-transparent bg-white hover:bg-gray-100 shadow-sm'}`}>
                          <input type="radio" checked={orgChartType === 'list'} onChange={() => setOrgChartType('list')} className="w-4 h-4 text-blue-600 focus:ring-blue-500" />
                          <span className="font-bold text-sm text-gray-800">Dùng danh sách nhập tay (Tự tạo bảng)</span>
                      </label>
                      <label className={`flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all flex-1 ${orgChartType === 'image' ? 'border-blue-500 bg-blue-50/50' : 'border-transparent bg-white hover:bg-gray-100 shadow-sm'}`}>
                          <input type="radio" checked={orgChartType === 'image'} onChange={() => setOrgChartType('image')} className="w-4 h-4 text-blue-600 focus:ring-blue-500" />
                          <span className="font-bold text-sm text-gray-800">Dùng Hình ảnh (Kéo thả/Link)</span>
                      </label>
                  </div>
              </div>

              {orgChartType === 'list' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-bold text-gray-700">Danh sách Phòng ban / Đơn vị</label>
                        <button onClick={addDepartment} className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center hover:bg-green-200 transition-colors"><Plus className="w-4 h-4 mr-1"/> Thêm khối</button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {departments.map((dept, index) => (
                            <div key={index} className="flex items-center gap-2 group">
                                <input type="text" value={dept} onChange={(e) => updateDepartment(index, e.target.value)} className="flex-1 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 transition-all hover:border-blue-300" placeholder={`Phòng ban ${index + 1}`}/>
                                <button onClick={() => removeDepartment(index)} className="p-3 text-red-500 bg-red-50 hover:bg-red-500 hover:text-white rounded-lg transition-colors"><Trash2 className="w-5 h-5"/></button>
                            </div>
                        ))}
                    </div>
                </div>
              )}
              KẾT THÚC ẨN */}

              {/* PHẦN DÙNG HÌNH ẢNH (MẶC ĐỊNH HIỂN THỊ LÊN) */}
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-blue-500"/> Hình ảnh Sơ đồ tổ chức
                  </label>
                  
                  <input 
                      type="text" 
                      className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 mb-3 text-sm bg-white" 
                      placeholder="Dán link ảnh sơ đồ vào đây..." 
                      value={orgChartImg} 
                      onChange={(e) => setOrgChartImg(e.target.value)} 
                  />

                  <ImageSourcePicker
                      disabled={isUploading}
                      onFileSelected={async (file) => {
                          const imageUrl = await uploadImage(file);
                          if (imageUrl) setOrgChartImg(imageUrl);
                      }}
                      onLibrarySelected={setOrgChartImg}
                  >
                  {(open) => (
                  <div onClick={open} className={`relative group rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 transition-all text-center flex flex-col items-center justify-center p-8 cursor-pointer ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      {orgChartImg ? (
                          <div className="relative w-full max-w-2xl mx-auto">
                              <img src={orgChartImg} alt="Preview Org Chart" className="w-full h-auto max-h-[400px] object-contain rounded-lg shadow-sm border border-gray-200 bg-white"/>
                              <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <span className="text-white text-sm font-bold">Thay đổi Hình ảnh Sơ đồ</span>
                              </div>
                          </div>
                      ) : (
                          <div className="py-8">
                              <div className="bg-white p-4 rounded-full shadow-sm w-fit mx-auto mb-4">
                                  {isUploading ? (
                                      <svg className="w-8 h-8 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                  ) : (
                                      <Layers className="w-8 h-8 text-blue-500"/>
                                  )}
                              </div>
                              <p className="text-base font-medium text-gray-700">
                                  {isUploading ? "Đang tải ảnh lên..." : <>Bấm để chọn sơ đồ <span className="text-blue-600 underline">từ máy hoặc thư viện web</span></>}
                              </p>
                          </div>
                      )}
                      
                  </div>
                  )}
                  </ImageSourcePicker>
              </div>

              <div className="pt-4 border-t mt-6"><SaveConfigButton onClick={handleSaveConfigs} loading={loading} /></div>
          </div>
      )}

      {activeTab === 'members' && (
          <div className="grid lg:grid-cols-3 gap-8 animate-in fade-in">
              <div className="lg:col-span-1">
                  <div className={`p-6 rounded-2xl shadow-sm border ${editingMemberId ? 'bg-yellow-50 border-yellow-300' : 'bg-white border-gray-100'} sticky top-6`}>
                      <div className="flex justify-between items-center mb-6">
                          <h2 className="text-lg font-extrabold text-gray-900">{editingMemberId ? 'Sửa Lãnh Đạo' : 'Thêm Mới Lãnh Đạo'}</h2>
                          {editingMemberId && <button onClick={resetMemberForm} className="text-gray-400 hover:text-red-500 bg-white rounded-full p-1 shadow-sm"><X className="w-5 h-5"/></button>}
                      </div>
                      <form onSubmit={handleSaveMember} className="space-y-4">
                          <div>
                              <label className="block text-sm font-bold text-gray-700 mb-1">Họ và Tên *</label>
                              <input required type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={memberForm.name} onChange={e => setMemberForm({...memberForm, name: e.target.value})}/>
                          </div>
                          <div>
                              <label className="block text-sm font-bold text-gray-700 mb-1">Chức vụ *</label>
                              <input required type="text" placeholder="VD: Tổng Giám Đốc" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={memberForm.position} onChange={e => setMemberForm({...memberForm, position: e.target.value})}/>
                          </div>
                          
                          <div>
                              <label className="block text-sm font-bold text-gray-700 mb-1">Ảnh Avatar (Dán link hoặc Upload)</label>
                              
                              <input 
                                  type="text" 
                                  placeholder="Dán link ảnh (nếu có) vào đây..." 
                                  className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white mb-3 text-sm" 
                                  value={memberForm.image} 
                                  onChange={e => setMemberForm({...memberForm, image: e.target.value})}
                              />

                              <ImageSourcePicker
                                  disabled={isUploading}
                                  onFileSelected={async (file) => {
                                      const imageUrl = await uploadImage(file);
                                      if (imageUrl) setMemberForm((current) => ({...current, image: imageUrl}));
                                  }}
                                  onLibrarySelected={(url) => setMemberForm((current) => ({...current, image: url}))}
                              >
                              {(open) => (
                              <div onClick={open} className={`relative group rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 transition-all text-center flex flex-col items-center justify-center p-6 cursor-pointer ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                                  {memberForm.image ? (
                                      <div className="relative w-28 h-28 mx-auto">
                                          <img src={memberForm.image} alt="preview" className="w-full h-full object-cover rounded-full border-4 border-white shadow-md"/>
                                          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                              <span className="text-white text-xs font-bold">Đổi ảnh</span>
                                          </div>
                                      </div>
                                  ) : (
                                      <div className="py-4">
                                          <div className="bg-white p-3 rounded-full shadow-sm w-fit mx-auto mb-3">
                                              {isUploading ? (
                                                  <svg className="w-6 h-6 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                              ) : (
                                                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                              )}
                                          </div>
                                          <p className="text-sm font-medium text-gray-600">
                                              {isUploading ? "Đang xử lý..." : <>Bấm để chọn ảnh <span className="text-blue-600">từ máy hoặc thư viện web</span></>}
                                          </p>
                                          <p className="text-[11px] text-gray-400 mt-1">Hỗ trợ tự động tối ưu qua Cloudinary</p>
                                      </div>
                                  )}
                                  
                              </div>
                              )}
                              </ImageSourcePicker>
                          </div>
                          
                          <div>
                              <label className="block text-sm font-bold text-gray-700 mb-1">Tiểu sử ngắn</label>
                              <textarea rows={4} placeholder="Nhập một đoạn giới thiệu ngắn..." className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white" value={memberForm.bio} onChange={e => setMemberForm({...memberForm, bio: e.target.value})}></textarea>
                          </div>
                          
                          <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 transition-all shadow-md hover:shadow-lg flex justify-center items-center gap-2 mt-2">
                              <Save className="w-5 h-5"/> {editingMemberId ? 'Lưu Thay Đổi' : 'Thêm Vào Danh Sách'}
                          </button>
                      </form>
                  </div>
              </div>
              
              <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4 h-fit">
                  {members.map(m => (
                      <div key={m.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex gap-4 hover:shadow-md hover:border-blue-100 transition-all group">
                          <img src={m.image || "https://placehold.co/100x100"} alt={m.name} className="w-20 h-20 rounded-full object-cover bg-gray-50 border border-gray-200 group-hover:border-blue-400 group-hover:scale-105 transition-all duration-300"/>
                          <div className="flex-1 flex flex-col justify-center">
                              <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{m.name}</h3>
                              <p className="text-[13px] text-blue-600 font-bold uppercase tracking-widest mb-3 line-clamp-1">{m.position}</p>
                              <div className="flex gap-2 mt-auto">
                                  <button onClick={() => {
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                      editMember(m);
                                  }} className="flex-1 py-1.5 bg-gray-50 text-gray-700 font-bold text-[13px] rounded hover:bg-blue-50 hover:text-blue-700 flex items-center justify-center gap-1 transition-colors">
                                      <Pencil className="w-3.5 h-3.5"/> Sửa
                                  </button>
                                  <button onClick={() => handleDeleteMember(m.id || "")} className="flex-1 py-1.5 bg-red-50 text-red-600 font-bold text-[13px] rounded hover:bg-red-500 hover:text-white flex items-center justify-center gap-1 transition-colors">
                                      <Trash2 className="w-3.5 h-3.5"/> Xóa
                                  </button>
                              </div>
                          </div>
                      </div>
                  ))}
                  
                  {members.length === 0 && (
                      <div className="sm:col-span-2 flex flex-col items-center justify-center py-20 text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                          <div className="bg-white p-4 rounded-full shadow-sm mb-3">
                             <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                          </div>
                          <p className="font-medium text-gray-500">Chưa có thành viên nào.</p>
                          <p className="text-sm">Hãy thêm lãnh đạo ở cột bên trái.</p>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button 
      onClick={onClick} 
      className={`px-5 py-2.5 font-bold text-sm flex items-center gap-2 rounded-lg transition-all ${active ? 'bg-blue-600 text-white shadow-md transform -translate-y-0.5' : 'bg-transparent text-gray-600 hover:bg-gray-100'}`}
    >
      {icon} {label}
    </button>
  );
}

function SaveConfigButton({ onClick, loading }: { onClick: () => void, loading: boolean }) {
  return (
    <button 
      onClick={onClick} 
      disabled={loading} 
      className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all w-full sm:w-auto"
    >
      <Save className="w-5 h-5"/> {loading ? "Đang lưu..." : "Lưu Thay Đổi Cấu Hình"}
    </button>
  );
}
