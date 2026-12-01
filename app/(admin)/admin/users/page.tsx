"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Shield, User as UserIcon, CheckSquare, Briefcase, Edit, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// 1. DANH SÁCH CHI TIẾT CÁC QUYỀN (FEATURES)
const FEATURES = [
  { id: "ADMIN", label: "Toàn quyền Admin (Tất cả)", color: "text-red-600" },
  { id: "USERS", label: "Quản lý Tài khoản & Phân quyền", color: "text-blue-600" },
  { id: "ABOUT", label: "Giới thiệu & Lãnh đạo", color: "text-slate-700" },
  { id: "TAGS", label: "Quản lý Danh mục (Tags)", color: "text-slate-700" },
  { id: "PRICES", label: "Giá xăng dầu", color: "text-slate-700" },
  { id: "POSTS", label: "Quản lý Bài viết", color: "text-slate-700" },
  { id: "RECRUIT", label: "Quản lý Tuyển dụng", color: "text-slate-700" },
  { id: "LOCATIONS", label: "Quản lý Cửa hàng", color: "text-slate-700" },
  { id: "EVENTS", label: "Quản lý Giao diện", color: "text-slate-700" },
  { id: "PARTNERS", label: "Quản lý Đối tác", color: "text-slate-700" },
  { id: "SETTINGS", label: "Cài đặt hệ thống", color: "text-slate-700" },
];

// 2. KHUÔN MẪU CHIA ROLE NHANH
const ROLE_TEMPLATES: Record<string, { name: string, features: string[] }> = {
  SALES: { name: "Nhân viên Kinh doanh", features: ["PRICES", "LOCATIONS", "PARTNERS"] },
  HR: { name: "Nhân viên Hành chính/Nhân sự", features: ["ABOUT", "RECRUIT", "POSTS"] },
  ADMIN: { name: "Quản trị viên hệ thống", features: ["ADMIN"] },
  CUSTOM: { name: "Tùy chỉnh (Tự ghép quyền)", features: [] }
};

export default function AdminAccountPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // States cho Form TẠO MỚI
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [selectedRoleGroup, setSelectedRoleGroup] = useState("SALES"); 
  const [selectedRoles, setSelectedRoles] = useState<string[]>(ROLE_TEMPLATES["SALES"].features); 

  // States cho Bảng SỬA QUYỀN
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editRoles, setEditRoles] = useState<string[]>([]);

  const getHeaders = (): Record<string, string> => {
    const token = localStorage.getItem("token");
    if (!token) return {};
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true"
    };
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const myRoles = localStorage.getItem("role") || localStorage.getItem("userRoles") || ""; 

    if (!token) {
      toast.error("Vui lòng đăng nhập!");
      router.push("/login");
      return;
    }

    // Cho phép cả ADMIN và người có quyền USERS (Quản lý tài khoản) truy cập
    if (!myRoles.includes("ADMIN") && !myRoles.includes("USERS")) {
      toast.error("Truy cập bị từ chối! Bạn không có quyền quản lý Tài khoản.");
      router.push("/admin/dashboard");
      return;
    }

    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/users`, { headers: getHeaders() });
      if (res.ok) {
          const data = await res.json();
          setUsers(Array.isArray(data) ? data : data.content || []);
      } else if (res.status === 403) {
          toast.error("Lỗi 403: Không có quyền truy cập API lấy danh sách user.");
      }
    } catch (e) { 
        toast.error("Lỗi tải danh sách người dùng.");
    }
  };

  const handleRoleGroupChange = (groupKey: string) => {
    setSelectedRoleGroup(groupKey);
    if (groupKey !== "CUSTOM") {
      setSelectedRoles(ROLE_TEMPLATES[groupKey].features);
    }
  };

  // Hàm chung để Tích/Bỏ tích checkbox (Dùng cho cả Tạo mới và Sửa)
  const toggleRole = (id: string, isEditing: boolean = false) => {
    const currentRoles = isEditing ? editRoles : selectedRoles;
    const setRolesFn = isEditing ? setEditRoles : setSelectedRoles;

    // ĐÃ XÓA DÒNG CODE GÂY NHẢY DROPDOWN Ở ĐÂY ĐỂ GIỮ NGUYÊN CHỨC DANH!
    
    // Nếu chọn ADMIN thì hủy hết các quyền lặt vặt khác vì ADMIN bao trọn rồi
    if (id === "ADMIN") {
      setRolesFn(currentRoles.includes("ADMIN") ? [] : ["ADMIN"]);
      return;
    }
    
    let newRoles = currentRoles.includes(id) ? currentRoles.filter(r => r !== id) : [...currentRoles, id];
    newRoles = newRoles.filter(r => r !== "ADMIN"); // Đã chọn quyền lẻ thì bỏ dấu tích ADMIN đi
    setRolesFn(newRoles);
  };

  // TẠO TÀI KHOẢN MỚI
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRoles.length === 0) return toast.error("Vui lòng chọn ít nhất 1 quyền truy cập!");
    
    setLoading(true);
    try {
      const payload = { ...form, role: selectedRoles.join(",") };
      const res = await fetch(`${API_URL}/admin/users`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        toast.success("Tạo tài khoản thành công!");
        setForm({ username: "", email: "", password: "" });
        setSelectedRoleGroup("SALES");
        setSelectedRoles(ROLE_TEMPLATES["SALES"].features);
        fetchUsers();
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || "Email hoặc Username đã tồn tại!");
      }
    } catch (e) { toast.error("Lỗi kết nối Server"); } 
    finally { setLoading(false); }
  };

  // MỞ FORM SỬA QUYỀN
  const openEdit = (user: any) => {
    setEditingUserId(user.id);
    setEditRoles(user.role ? user.role.split(",") : []); 
  };

  // LƯU CẬP NHẬT QUYỀN
  const handleSaveEditRole = async (id: string) => {
    if (editRoles.length === 0) return toast.error("Người dùng phải có ít nhất 1 quyền!");
    
    setIsUpdating(true);
    try {
      const newRoleString = editRoles.join(",");
      // Gọi API PUT để cập nhật quyền
      const res = await fetch(`${API_URL}/admin/users/${id}/role`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ role: newRoleString })
      });
      
      if (res.ok) {
        toast.success("Cập nhật quyền thành công!");
        setEditingUserId(null); 
        
        // Cập nhật trực tiếp State để UI phản hồi ngay lập tức (không cần chờ fetch lại)
        setUsers(users.map(u => u.id === id ? { ...u, role: newRoleString } : u));
      } else {
        const err = await res.json();
        toast.error(err.message || "Lỗi 403: Backend chặn quyền cập nhật API này!");
      }
    } catch (e) { 
        toast.error("Lỗi kết nối Server"); 
    } finally {
        setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa tài khoản này vĩnh viễn?")) return;
    try {
        const res = await fetch(`${API_URL}/admin/users/${id}`, { method: "DELETE", headers: getHeaders() });
        if(res.ok) {
            toast.success("Đã xóa tài khoản!");
            setUsers(users.filter(u => u.id !== id));
        } else {
            toast.error("Không thể xóa tài khoản này!");
        }
    } catch(e) {}
  };

  // IN GIAO DIỆN CÁC NHÃN QUYỀN
  const renderRoleBadges = (roleString: string) => {
      if (!roleString) return <span className="text-gray-400 text-xs">Không có quyền</span>;
      const roles = roleString.split(",");
      if (roles.includes("ADMIN") || roles.includes("ROLE_ADMIN")) {
         return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-md text-xs font-bold">Quản trị viên (Full)</span>;
      }

      return (
          <div className="flex flex-wrap gap-1 mt-1 justify-start xl:justify-end max-w-[280px]">
              {roles.map(r => {
                  const feature = FEATURES.find(f => f.id === r);
                  return <span key={r} className="bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100 text-[10px] font-semibold whitespace-nowrap">{feature ? feature.label : r}</span>
              })}
          </div>
      );
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 bg-slate-50 min-h-screen">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Shield className="text-blue-600"/> Quản Lý Phân Quyền Tài Khoản</h1>
        <p className="text-slate-500 text-sm mt-1">Cấp tài khoản và chỉnh sửa các tính năng truy cập cho từng nhân viên.</p>
      </div>

      <div className="grid xl:grid-cols-3 gap-8">
        
        {/* --- CỘT TRÁI: FORM TẠO TÀI KHOẢN --- */}
        <div className="xl:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
          <h2 className="font-bold text-lg mb-4">Cấp tài khoản mới</h2>
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-600">Email đăng nhập</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full p-2.5 border rounded-lg mt-1 outline-none focus:border-blue-500 bg-slate-50" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Tên hiển thị</label>
              <input type="text" required value={form.username} onChange={e => setForm({...form, username: e.target.value})} className="w-full p-2.5 border rounded-lg mt-1 outline-none focus:border-blue-500 bg-slate-50" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Mật khẩu khởi tạo</label>
              <input type="text" required value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full p-2.5 border rounded-lg mt-1 outline-none focus:border-blue-500 bg-slate-50" />
            </div>
            
            <div className="pt-4 border-t mt-2">
              <label className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2"><Briefcase className="w-4 h-4 text-orange-500"/> Phân chia bộ phận</label>
              <select 
                value={selectedRoleGroup} 
                onChange={e => handleRoleGroupChange(e.target.value)} 
                className="w-full p-2.5 border rounded-lg outline-none focus:border-blue-500 bg-orange-50 text-orange-800 font-semibold text-sm mb-4"
              >
                {Object.entries(ROLE_TEMPLATES).map(([key, template]) => (
                  <option key={key} value={key}>{template.name}</option>
                ))}
              </select>

              <label className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3"><CheckSquare className="w-4 h-4 text-blue-600"/> Tích chọn tính năng</label>
              <div className="grid grid-cols-1 gap-2">
                {FEATURES.map(f => (
                  <label key={f.id} className={`flex items-center gap-3 p-2.5 border rounded-xl cursor-pointer transition-all ${selectedRoles.includes(f.id) ? 'bg-blue-50/50 border-blue-400' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
                    <input type="checkbox" checked={selectedRoles.includes(f.id)} onChange={() => toggleRole(f.id, false)} className="w-4 h-4 text-blue-600 rounded cursor-pointer" />
                    <span className={`text-xs font-bold ${f.color}`}>{f.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white font-bold p-3.5 rounded-xl hover:bg-slate-800 transition-colors flex justify-center items-center gap-2 mt-4 disabled:bg-slate-500">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5"/>} 
              {loading ? "Đang tạo..." : "Thêm tài khoản"}
            </button>
          </form>
        </div>

        {/* --- CỘT PHẢI: DANH SÁCH & SỬA QUYỀN TRỰC TIẾP --- */}
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="font-bold text-lg mb-4">Danh sách người dùng ({users.length})</h2>
          
          {users.length === 0 ? (
            <div className="text-center py-10 text-gray-400 italic">Đang tải dữ liệu...</div>
          ) : (
            <div className="space-y-4">
              {users.map(u => (
                <div key={u.id} className={`border rounded-xl overflow-hidden transition-all ${editingUserId === u.id ? 'border-blue-300 ring-4 ring-blue-50 shadow-md' : 'border-slate-100 bg-white hover:shadow-md'}`}>
                  
                  {/* --- KHỐI HIỂN THỊ THÔNG TIN USER --- */}
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between p-4 gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 shrink-0">
                        <UserIcon className="w-6 h-6"/>
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 leading-tight text-lg">{u.username}</h3>
                        <p className="text-sm text-slate-500">{u.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col xl:items-end gap-3 w-full xl:w-auto">
                      <div className="text-left xl:text-right flex-1 xl:flex-none">
                        {renderRoleBadges(u.role)}
                      </div>
                      
                      <div className="flex gap-2">
                        {/* Nút Mở/Đóng Bảng Sửa */}
                        <button 
                          onClick={() => editingUserId === u.id ? setEditingUserId(null) : openEdit(u)} 
                          className={`px-3 py-1.5 flex items-center gap-1.5 text-xs font-bold rounded-lg transition-colors ${editingUserId === u.id ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' : 'text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100'}`}
                        >
                          {editingUserId === u.id ? <X className="w-4 h-4"/> : <Edit className="w-4 h-4"/>}
                          {editingUserId === u.id ? "Đóng" : "Sửa Quyền"}
                        </button>
                        
                        <button onClick={() => handleDelete(u.id)} className="px-3 py-1.5 text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 border border-red-100 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* --- BẢNG CHECKBOX SỬA QUYỀN (INLINE EDIT) --- */}
                  {editingUserId === u.id && (
                    <div className="bg-slate-50 border-t border-slate-200 p-5">
                      <p className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-blue-600"/> 
                        Tích chọn lại các tính năng cho tài khoản <span className="text-blue-600">"{u.username}"</span>
                      </p>
                      
                      {/* Grid hiện Checkbox Sửa */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
                        {FEATURES.map(f => (
                          <label key={f.id} className={`flex items-center gap-2 p-2 border rounded-lg cursor-pointer transition-all ${editRoles.includes(f.id) ? 'bg-white border-blue-400 shadow-sm' : 'bg-transparent border-slate-200 hover:bg-white'}`}>
                            <input 
                              type="checkbox" 
                              checked={editRoles.includes(f.id)} 
                              onChange={() => toggleRole(f.id, true)} 
                              className="w-4 h-4 text-blue-600 rounded cursor-pointer" 
                            />
                            <span className={`text-xs font-bold ${f.color}`}>{f.label}</span>
                          </label>
                        ))}
                      </div>

                      <div className="flex justify-end gap-2 border-t pt-4">
                        <button onClick={() => setEditingUserId(null)} disabled={isUpdating} className="px-5 py-2 text-sm font-bold bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors">
                          Hủy bỏ
                        </button>
                        <button onClick={() => handleSaveEditRole(u.id)} disabled={isUpdating} className="flex items-center gap-2 px-5 py-2 text-sm font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:bg-blue-400">
                          {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
                          {isUpdating ? "Đang lưu..." : "Lưu quyền mới"}
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}