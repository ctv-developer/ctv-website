"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Briefcase, DollarSign, MapPin, Calendar, Users, 
  Plus, Edit, Trash2, Save, ArrowLeft, Loader2 
} from "lucide-react";
import Editor from "@/components/Editor"; 
import { toast } from "sonner"; // Đổi sang dùng toast cho xịn
import { useRouter } from "next/navigation";

type Recruitment = {
  id: string;
  title: string;
  slug: string;
  salary: string;
  location: string;
  experience: string;
  quantity: number;
  deadline: string;
  content: string;
  status: 'active' | 'expired';
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function RecruitmentManager() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [jobs, setJobs] = useState<Recruitment[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
      title: "", 
      slug: "",
      salary: "", 
      location: "Hà Nội", 
      experience: "Không yêu cầu", 
      quantity: 1, 
      deadline: "", 
      content: "", 
      status: "active"
  });

  const getHeaders = () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
      return { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true"
      } as HeadersInit;
  };

  // ĐÃ SỬA: LẮP BỘ QUÉT QUYỀN VÀO ĐÂY
  useEffect(() => { 
      const token = localStorage.getItem("token");
      // Cố gắng bắt cả 2 trường hợp tên biến lưu role
      const myRoles = localStorage.getItem("role") || localStorage.getItem("userRoles") || "";

      if (!token) {
        toast.error("Vui lòng đăng nhập!");
        router.push("/login");
        return;
      }

      // QUAN TRỌNG: Chỉ ADMIN hoặc người có quyền RECRUIT mới được vào
      // Nếu bạn dùng chữ RECRUITMENT ở Backend, hãy đổi chữ RECRUIT dưới đây thành RECRUITMENT nhé!
      if (!myRoles.includes("ADMIN") && !myRoles.includes("RECRUIT")) {
        toast.error("Truy cập bị từ chối! Bạn không có quyền quản lý Tuyển dụng.");
        router.push("/admin/dashboard");
        return;
      }

      // Nếu đủ quyền thì mới được gọi API
      fetchJobs(); 
  }, []);

  const generateSlug = (text: string) => {
      return text.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newTitle = e.target.value;
      setFormData({
          ...formData,
          title: newTitle,
          slug: generateSlug(newTitle)
      });
  };

  const fetchJobs = async () => {
      try {
          // LƯU Ý: Nếu Backend của bạn là /recruitments (số nhiều) thì thêm chữ s vào đây!
          const res = await fetch(`${API_URL}/admin/recruitment`, { headers: getHeaders() });
          if(res.ok) {
              const data = await res.json();
              setJobs(data);
          } else if (res.status === 403) {
             toast.error("Lỗi 403: Bạn chưa được cấp quyền gọi API này từ Backend!");
          }
      } catch (e) { 
          console.error(e); 
      }
  };

  const handleCreate = () => {
      setEditingId(null);
      setFormData({
          title: "", slug: "", salary: "", location: "Hà Nội", 
          experience: "1 năm", quantity: 1, 
          deadline: new Date().toISOString().split('T')[0], 
          content: "", status: "active"
      });
      setViewMode('form');
  };

  const handleEdit = (job: Recruitment) => {
      setEditingId(job.id);
      setFormData({
          title: job.title, 
          slug: job.slug || generateSlug(job.title),
          salary: job.salary, 
          location: job.location,
          experience: job.experience, 
          quantity: job.quantity,
          deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : "",
          content: job.content, 
          status: job.status as any
      });
      setViewMode('form');
  };

  const handleSave = async () => {
      if (!formData.title) return toast.error("Vui lòng nhập tiêu đề!");
      setLoading(true);
      try {
          // LƯU Ý: Nếu Backend của bạn là /recruitments (số nhiều) thì thêm chữ s vào đây!
          const url = editingId ? `${API_URL}/admin/recruitment/${editingId}` : `${API_URL}/admin/recruitment`;
          const method = editingId ? "PUT" : "POST";
          
          const res = await fetch(url, { 
              method, 
              headers: getHeaders(), 
              body: JSON.stringify(formData) 
          });

          if (!res.ok) throw new Error("Lỗi khi lưu");

          fetchJobs();
          setViewMode('list');
          toast.success("Lưu tin tuyển dụng thành công!");
      } catch (e) { 
          toast.error("Lỗi lưu dữ liệu!"); 
      } finally { 
          setLoading(false); 
      }
  };

  const handleDelete = async (id: string) => {
      if(!confirm("Xóa tin tuyển dụng này vĩnh viễn?")) return;
      try {
          // LƯU Ý: Nếu Backend của bạn là /recruitments (số nhiều) thì thêm chữ s vào đây!
          const res = await fetch(`${API_URL}/admin/recruitment/${id}`, { method: "DELETE", headers: getHeaders() });
          if (res.ok) {
             toast.success("Đã xóa thành công!");
             fetchJobs();
          } else {
             toast.error("Không thể xóa!");
          }
      } catch (e) {
          toast.error("Lỗi xóa dữ liệu");
      }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border">
         <h1 className="text-xl font-bold flex items-center gap-2 text-gray-800">
            <Briefcase className="text-blue-600"/> Quản lý Tuyển dụng
         </h1>
         {viewMode === 'list' ? (
             <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
                 <Plus className="w-4 h-4 mr-2"/> Đăng tin mới
             </Button>
         ) : (
             <Button variant="ghost" onClick={() => setViewMode('list')}>
                 <ArrowLeft className="w-4 h-4 mr-2"/> Quay lại
             </Button>
         )}
      </div>

      {viewMode === 'list' && (
          <div className="grid gap-4">
              {jobs.map(job => (
                  <div key={job.id} className="bg-white p-4 rounded-lg shadow-sm border flex justify-between items-center group hover:shadow-md transition-all">
                      <div>
                          <h3 className="font-bold text-lg text-gray-800">{job.title}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-1">
                              <span className="flex items-center gap-1"><DollarSign size={14}/> {job.salary}</span>
                              <span className="flex items-center gap-1"><MapPin size={14}/> {job.location}</span>
                              <span className="flex items-center gap-1"><Users size={14}/> SL: {job.quantity}</span>
                              <span className="flex items-center gap-1"><Calendar size={14}/> Hạn: {new Date(job.deadline).toLocaleDateString('vi-VN')}</span>
                          </div>
                      </div>
                      <div className="flex items-center gap-2">
                          <Badge className={job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                              {job.status === 'active' ? 'Đang tuyển' : 'Đã đóng'}
                          </Badge>
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(job)}><Edit className="w-4 h-4 text-blue-600"/></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(job.id)}><Trash2 className="w-4 h-4 text-red-600"/></Button>
                      </div>
                  </div>
              ))}
              {jobs.length === 0 && <p className="text-center text-gray-400 py-10">Chưa có tin tuyển dụng nào.</p>}
          </div>
      )}

      {viewMode === 'form' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-20">
              <div className="lg:col-span-2 space-y-4">
                  <Card>
                      <CardContent className="p-6 space-y-4">
                          <div>
                              <Label className="font-bold mb-1 block">Vị trí tuyển dụng</Label>
                              <Input className="text-lg font-bold" value={formData.title} onChange={handleTitleChange} placeholder="VD: Nhân viên kinh doanh..."/>
                          </div>
                          <div>
                              <Label className="text-xs text-gray-500 mb-1 block">Đường dẫn (Slug)</Label>
                              <Input className="bg-gray-50 font-mono text-sm" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})}/>
                          </div>
                          <div className="min-h-[400px] mt-4">
                              <Label className="mb-2 block font-bold">Mô tả chi tiết (JD)</Label>
                              <Editor value={formData.content} onChange={val => setFormData({...formData, content: val})} />
                          </div>
                      </CardContent>
                  </Card>
              </div>
              <div className="space-y-4">
                  <Card>
                      <CardContent className="p-6 space-y-4">
                          <Button onClick={handleSave} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700">
                              {loading ? <Loader2 className="animate-spin mr-2"/> : <Save className="mr-2 w-4 h-4"/>} Lưu tin
                          </Button>
                          <div className="grid grid-cols-1 gap-3">
                              <div>
                                  <Label>Mức lương</Label>
                                  <Input value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value})} placeholder="VD: 10 - 15 Triệu"/>
                              </div>
                              <div>
                                  <Label>Số lượng cần tuyển</Label>
                                  <Input type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)})} />
                              </div>
                              <div>
                                  <Label>Kinh nghiệm</Label>
                                  <Input value={formData.experience} onChange={e => setFormData({...formData, experience: e.target.value})} placeholder="VD: 1 năm / Không yêu cầu"/>
                              </div>
                              <div>
                                  <Label>Địa điểm làm việc</Label>
                                  <Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                              </div>
                              <div>
                                  <Label>Hạn nộp hồ sơ</Label>
                                  <Input type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
                              </div>
                              <div>
                                  <Label>Trạng thái tin</Label>
                                  <select className="w-full border rounded p-2 bg-white" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                                      <option value="active">Đang tuyển (Hiển thị)</option>
                                      <option value="expired">Đã hết hạn (Ẩn)</option>
                                  </select>
                              </div>
                          </div>
                      </CardContent>
                  </Card>
              </div>
          </div>
      )}
    </div>
  );
}