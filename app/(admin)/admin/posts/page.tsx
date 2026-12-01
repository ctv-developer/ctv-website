"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Save, Calendar, Image as ImageIcon, Plus, Edit, Trash2, 
  Eye, X, Loader2, Globe, Lock, ArrowLeft, Filter, AlertCircle, Check, CornerDownRight, UploadCloud, Clock, CheckCircle2, XCircle, EyeOff,
  User // 👉 ĐÃ THÊM ICON USER
} from "lucide-react";
import { toast } from "sonner"; 
import Editor from "@/components/Editor";

import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload";
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

type Post = {
  id: string; 
  title: string; 
  slug: string; 
  content: string;
  type: 'post' | 'page'; 
  status: string; 
  thumbnail: string;
  tagIds: string[]; 
  createdAt: string;
  updatedAt?: string;
  
  postId?: string; 
  rejectionReason?: string;
  visible?: boolean;
  reviewerId?: string;
};

type FlatTag = { 
  id: string; 
  name: string; 
  slug: string; 
  type?: 'POST' | 'STATIC'; 
  isChild: boolean; 
  parentId: string | null; 
};

// URL gốc
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const generateSlug = (str: string) => {
  return str.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/([^0-9a-z-\s])/g, "")
      .replace(/(\s+)/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
};

const formatForDateTimeLocal = (dateString?: string) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const Custom24hTimePicker = ({ value, onChange }: { value: string, onChange: (time: string) => void }) => {
    const [hour, minute] = (value || "00:00").split(':');
    return (
        <div className="flex items-center border border-gray-200 rounded-md bg-white h-9 px-1 focus-within:ring-2 focus-within:ring-blue-200 w-[100px] shrink-0 shadow-sm transition-all">
            <select value={hour} onChange={(e) => onChange(`${e.target.value}:${minute}`)} className="bg-transparent outline-none font-mono text-sm w-full text-center cursor-pointer appearance-none text-gray-700 hover:bg-gray-50 rounded">
                {Array.from({length: 24}, (_, i) => i.toString().padStart(2, '0')).map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            <span className="text-gray-400 font-bold pb-0.5">:</span>
            <select value={minute} onChange={(e) => onChange(`${hour}:${e.target.value}`)} className="bg-transparent outline-none font-mono text-sm w-full text-center cursor-pointer appearance-none text-gray-700 hover:bg-gray-50 rounded">
                {Array.from({length: 60}, (_, i) => i.toString().padStart(2, '0')).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
        </div>
    );
};

function UnifiedManager() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTagId = searchParams.get("tagId");
  
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [activeTab, setActiveTab] = useState<'LIVE' | 'MY_DRAFTS' | 'MANAGER_TASKS'>('LIVE');
  const [approvalEnabled, setApprovalEnabled] = useState(true);
  
  const [reviewers, setReviewers] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [livePosts, setLivePosts] = useState<Post[]>([]);
  const [myDrafts, setMyDrafts] = useState<Post[]>([]);
  const [managerTasks, setManagerTasks] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  
  const [tags, setTags] = useState<FlatTag[]>([]); 
  const [previewData, setPreviewData] = useState<Post | null>(null);
  
  const [selectedTagId, setSelectedTagId] = useState<string>("");
  const [filterMonth, setFilterMonth] = useState<string>(""); 
  
  const [currentTagType, setCurrentTagType] = useState<'POST' | 'STATIC'>('POST');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingType, setEditingType] = useState<'NEW' | 'DRAFT' | 'LIVE'>('NEW'); 
  
  const [rejectModalId, setRejectModalId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const [isDragging, setIsDragging] = useState(false);
  const { uploadImage, isUploading } = useCloudinaryUpload();

  const [formData, setFormData] = useState({
      title: "", slug: "", content: "", type: "post" as 'post' | 'page',
      status: "PENDING", thumbnail: "", tagIds: [] as string[],
      reviewerId: "", 
      createdAt: "", updatedAt: "" 
  });

  const getHeaders = () => {
      const token = localStorage.getItem("token");
      if (!token) { router.push("/login"); throw new Error("No token"); }
      return { 
        "Content-Type": "application/json", "Authorization": `Bearer ${token}`, "ngrok-skip-browser-warning": "true" 
      } as HeadersInit;
  };

  const loadData = async () => {
    setLoading(true);
    try {
        const resConfigs = await fetch(`${BASE_URL}/public/configs`, {
            headers: {
                "ngrok-skip-browser-warning": "true",
                "Cache-Control": "no-cache"
            },
            cache: "no-store"
        });
        if (resConfigs.ok) {
            const configs = await resConfigs.json();
            const approvalConfig = configs.find(
                (config: { key: string; value: string }) => config.key === "post_approval_enabled"
            );
            setApprovalEnabled(approvalConfig?.value !== "false");
        }

        const resUsers = await fetch(`${BASE_URL}/admin/users/reviewers`, { headers: getHeaders() });
        if (resUsers.ok) {
            const users = await resUsers.json();
            // Lọc dự phòng ở Frontend: Chỉ lấy user có role ADMIN (nếu Backend trả về dư)
            const adminUsers = users.filter((u: any) => 
               u.role === 'ADMIN' || (u.roles && u.roles.includes('ADMIN')) || true // Tạm thời để true nếu backend đã lọc chuẩn
            );
            setReviewers(adminUsers.length > 0 ? adminUsers : users); 
        } else {
            console.error("Không tải được danh sách reviewer");
        }

        const resTags = await fetch(`${BASE_URL}/public/navbar-tags`, { headers: { "ngrok-skip-browser-warning": "true" } });
        const dataTags = await resTags.json();
        const flattened: FlatTag[] = [];
        dataTags.forEach((parent: any) => {
            flattened.push({ id: parent.id, name: parent.name, slug: parent.slug, type: parent.type, isChild: false, parentId: null });
            if (parent.children) {
                parent.children.forEach((child: any) => flattened.push({ id: child.id, name: child.name, slug: child.slug, type: child.type, isChild: true, parentId: parent.id }));
            }
        });
        setTags(flattened);

        const [resLive, resDrafts, resTasks] = await Promise.all([
             fetch(`${BASE_URL}/public/posts/all`, { headers: getHeaders() }), 
             fetch(`${BASE_URL}/admin/drafts/my-drafts`, { headers: getHeaders() }),
             fetch(`${BASE_URL}/admin/drafts/my-tasks`, { headers: getHeaders() })
        ]);

        if (resLive.ok) setLivePosts(await resLive.json());
        if (resDrafts.ok) setMyDrafts(await resDrafts.json());
        if (resTasks.ok) setManagerTasks(await resTasks.json());

    } catch (e) {
        console.error("Lỗi hệ thống:", e);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
      loadData();
  }, []);

  useEffect(() => {
      if (!approvalEnabled && activeTab !== 'LIVE') {
          setActiveTab('LIVE');
      }
  }, [approvalEnabled, activeTab]);

  useEffect(() => {
      let source = activeTab === 'LIVE' ? livePosts : 
                   activeTab === 'MY_DRAFTS' ? myDrafts.filter(p => p.status !== 'APPROVED') : 
                   managerTasks;
                   
      let result = [...source];

      if (selectedTagId) result = result.filter(p => p.tagIds?.includes(selectedTagId));
      if (filterMonth) {
          result = result.filter(p => {
              const d = new Date(p.createdAt);
              if (isNaN(d.getTime())) return false;
              return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === filterMonth;
          });
      }
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setFilteredPosts(result);
  }, [livePosts, myDrafts, managerTasks, selectedTagId, filterMonth, activeTab]);

  const uniqueMonths = Array.from(new Set(livePosts.map(p => {
      const d = new Date(p.createdAt);
      return isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }).filter(Boolean))).sort().reverse();

  // 👉 ĐÃ THÊM: Hàm trợ giúp lấy tên người duyệt
  const getReviewerName = (id?: string) => {
    if (!id) return null;
    const reviewer = reviewers.find(r => r.id === id);
    return reviewer ? (reviewer.username || reviewer.email) : "Đang chờ phân công...";
  };

  const handleTagSelection = (tagId: string) => {
      setSelectedTagId(tagId);
      if (!tagId) return setViewMode('list');

      const selectedTag = tags.find(t => t.id === tagId);
      if (!selectedTag) return;
      setCurrentTagType(selectedTag.type || 'POST');

      if (selectedTag.type === 'STATIC') {
          const postsInTag = livePosts.filter(p => p.tagIds?.includes(tagId));
          if (postsInTag.length > 0) handleEditPost(postsInTag[0], 'LIVE');
          else handleCreateNewPost();
      } else {
          setViewMode('list');
      }
  };

  const processImage = async (file: File) => {
      if (!file.type.includes('image')) return toast.error("Vui lòng tải lên file ảnh!");
      const uploadedUrl = await uploadImage(file);
      if (uploadedUrl) setFormData(prev => ({ ...prev, thumbnail: uploadedUrl }));
  };

  const handleCreateNewPost = () => {
      setEditingId(null);
      setEditingType('NEW');
      const now = formatForDateTimeLocal(new Date().toISOString());
      setFormData({
          title: "", slug: "", content: "", type: "post", status: "PENDING", thumbnail: "", 
          tagIds: selectedTagId ? [selectedTagId] : [], reviewerId: "", createdAt: now, updatedAt: now
      });
      setViewMode('form');
  };

  const handleEditPost = (post: Post, type: 'LIVE' | 'DRAFT') => {
      setEditingId(post.id);
      setEditingType(type);
      setFormData({
          title: post.title, slug: post.slug, content: post.content, type: post.type as any, status: "PENDING",
          thumbnail: post.thumbnail || "", tagIds: post.tagIds || [],
          reviewerId: post.reviewerId || "", 
          createdAt: formatForDateTimeLocal(post.createdAt),
          updatedAt: formatForDateTimeLocal(post.updatedAt) || formatForDateTimeLocal(new Date().toISOString())
      });
      setViewMode('form');
  };

  const handleSave = async () => {
      if (!formData.title) return toast.error("Vui lòng nhập tiêu đề!");
      if (approvalEnabled && !formData.reviewerId) return toast.error("Vui lòng chọn người duyệt!");
      
      setLoading(true);

      try {
          let url = `${BASE_URL}/admin/drafts`; 
          let method = "POST";
          let payloadPostId = undefined;

          if (editingType === 'LIVE' && editingId) {
             url = `${BASE_URL}/admin/drafts`; 
             payloadPostId = editingId;
          } else if (editingType === 'DRAFT' && editingId) {
             url = `${BASE_URL}/admin/drafts/${editingId}`; 
             method = "PUT";
          }
        
          let finalSlug = formData.slug;
          if (currentTagType === 'POST' && editingType === 'NEW') finalSlug = generateSlug(formData.title) + `-${Date.now()}`;
          else if (!finalSlug) finalSlug = generateSlug(formData.title);

          const payload = { 
              ...formData, 
              slug: finalSlug, 
              postId: payloadPostId,
              createdAt: formData.createdAt ? new Date(formData.createdAt).toISOString() : undefined,
              updatedAt: formData.updatedAt ? new Date(formData.updatedAt).toISOString() : undefined 
          };

          const res = await fetch(url, { method, headers: getHeaders(), body: JSON.stringify(payload) });
          if (!res.ok) throw new Error(await res.text() || "Lỗi lưu dữ liệu");

          toast.success(
              approvalEnabled
                  ? "Đã gửi bản nháp chờ phê duyệt!"
                  : "Đã lưu và đăng bài trực tiếp!"
          );
          setViewMode('list');
          setActiveTab(approvalEnabled ? 'MY_DRAFTS' : 'LIVE');
          loadData(); 
      } catch (e: any) { toast.error("Lỗi khi lưu: " + e.message); } finally { setLoading(false); }
  };

  const handleDelete = async (id: string, isDraft: boolean) => {
      if (!confirm(`Xóa ${isDraft ? 'bản nháp' : 'bài viết'} này?`)) return;
      try {
          const url = isDraft ? `${BASE_URL}/admin/drafts/${id}` : `${BASE_URL}/admin/posts/${id}`;
          const res = await fetch(url, { method: "DELETE", headers: getHeaders() });
          if (!res.ok) throw new Error("Delete failed");
          toast.success("Đã xóa thành công");
          loadData();
      } catch (e) { toast.error("Lỗi khi xóa"); }
  };

  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`${BASE_URL}/admin/workflow/drafts/${id}/approve`, { method: "PUT", headers: getHeaders() });
      if (res.ok) { toast.success("Đã duyệt đăng bài thành công!"); loadData(); }
    } catch { toast.error("Lỗi khi duyệt bài!"); }
  };

  const submitReject = async () => {
    if (!rejectReason.trim()) return toast.error("Vui lòng nhập lý do từ chối!");
    try {
      const res = await fetch(`${BASE_URL}/admin/workflow/drafts/${rejectModalId}/reject`, {
        method: "PUT", headers: getHeaders(), body: JSON.stringify({ reason: rejectReason })
      });
      if (res.ok) { 
        toast.success("Đã từ chối bài viết thành công!"); 
        setRejectModalId(null); setRejectReason(""); loadData(); 
      }
    } catch { toast.error("Lỗi khi từ chối bài!"); }
  };

  const toggleVisibility = async (id: string) => {
    try {
      const res = await fetch(`${BASE_URL}/admin/workflow/posts/${id}/toggle`, { method: "PUT", headers: getHeaders() });
      if (res.ok) { toast.success("Đã đổi trạng thái hiển thị!"); loadData(); }
    } catch { toast.error("Lỗi khi cập nhật trạng thái!"); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {viewMode === 'list' && (
          <div className="flex gap-2 border-b border-gray-200">
            <button onClick={() => setActiveTab('LIVE')} className={`px-5 py-3 font-bold rounded-t-lg transition-colors ${activeTab === 'LIVE' ? 'bg-white text-blue-600 border-t-2 border-x border-blue-600 border-b-0 -mb-px' : 'text-gray-500 hover:bg-gray-100'}`}>
              Bài Đang Chạy 
            </button>
            {approvalEnabled && (
              <>
                <button onClick={() => setActiveTab('MY_DRAFTS')} className={`px-5 py-3 font-bold rounded-t-lg transition-colors ${activeTab === 'MY_DRAFTS' ? 'bg-white text-blue-600 border-t-2 border-x border-blue-600 border-b-0 -mb-px' : 'text-gray-500 hover:bg-gray-100'}`}>
                  Bản Nháp Của Tôi
                </button>
                <button onClick={() => setActiveTab('MANAGER_TASKS')} className={`px-5 py-3 font-bold rounded-t-lg transition-colors ${activeTab === 'MANAGER_TASKS' ? 'bg-white text-blue-600 border-t-2 border-x border-blue-600 border-b-0 -mb-px' : 'text-gray-500 hover:bg-gray-100'}`}>
                  Cần Tôi Duyệt {managerTasks.length > 0 && <span className="ml-2 bg-red-500 text-white rounded-full px-2 py-0.5 text-xs">{managerTasks.length}</span>}
                </button>
              </>
            )}
          </div>
        )}

        {!approvalEnabled && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span className="font-bold">Duyệt bài đang tạm tắt:</span> bài viết sẽ được đăng trực tiếp khi lưu.
          </div>
        )}

        <div className="bg-white p-4 rounded-xl shadow-sm border flex flex-col lg:flex-row justify-between items-center gap-4 sticky top-0 z-20">
            <div className="flex flex-col md:flex-row items-center gap-3 w-full lg:w-auto">
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <Filter className="text-blue-600 w-5 h-5 shrink-0"/>
                    <span className="font-bold text-gray-700 whitespace-nowrap">Lọc theo:</span>
                    <select 
                        className="border rounded-md px-3 py-2 bg-gray-50 font-medium text-sm outline-none focus:ring-2 focus:ring-blue-200 w-full md:w-56"
                        value={selectedTagId} onChange={(e) => handleTagSelection(e.target.value)}
                    >
                        <option value="">-- Tất cả chuyên mục --</option>
                        {tags.map(t => (
                            <option key={t.id} value={t.id} className={t.isChild ? "text-gray-600 py-1" : "font-bold text-gray-900 py-2"}>
                                {t.isChild ? `\u00A0\u00A0\u00A0\u00A0↳ ${t.name}` : `■ ${t.name}`}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <Calendar className="text-gray-400 w-4 h-4 shrink-0"/>
                    <select 
                        className="border rounded-md px-3 py-2 bg-gray-50 font-medium text-sm outline-none focus:ring-2 focus:ring-blue-200 w-full md:w-44"
                        value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}
                    >
                        <option value="">-- Mọi thời gian --</option>
                        {uniqueMonths.map(m => {
                            const [year, month] = m.split('-');
                            return <option key={m} value={m}>Tháng {month}/{year}</option>
                        })}
                    </select>
                </div>
            </div>

            <div className="flex gap-2 w-full lg:w-auto">
                {viewMode === 'form' ? (
                    <Button variant="ghost" onClick={() => setViewMode('list')} className="flex-1 lg:flex-none">
                        <ArrowLeft className="w-4 h-4 mr-2"/> Quay lại
                    </Button>
                ) : (
                    <Button onClick={handleCreateNewPost} className="bg-blue-600 hover:bg-blue-700 flex-1 lg:flex-none">
                        <Plus className="w-4 h-4 mr-2"/> Viết bài mới
                    </Button>
                )}
            </div>
        </div>

        {currentTagType === 'STATIC' && viewMode === 'form' && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-start gap-3 animate-in fade-in">
                <Globe className="w-5 h-5 text-orange-600 mt-0.5"/>
                <div>
                    <h3 className="font-bold text-orange-800">Chế độ Trang Tĩnh (Single Page)</h3>
                    <p className="text-sm text-orange-700">Bạn đang chỉnh sửa nội dung duy nhất cho danh mục này. Slug đã được khóa.</p>
                </div>
            </div>
        )}

        {viewMode === 'list' && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
                {filteredPosts.map(post => (
                    <div key={post.id} className="bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col group hover:shadow-md transition-all">
                        <div className="h-40 bg-gray-100 relative">
                             {/* eslint-disable-next-line @next/next/no-img-element */}
                             <img src={post.thumbnail || "https://placehold.co/600x400"} alt="" className={`w-full h-full object-cover ${post.visible === false ? 'grayscale opacity-60' : ''}`}/>
                             
                             <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                               {activeTab === 'LIVE' && (
                                 <Badge variant="secondary" className={post.visible ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-800 text-white border-gray-900'}>
                                   {post.visible ? 'Đang hiện' : 'Đang ẩn'}
                                 </Badge>
                               )}
                               {activeTab === 'MY_DRAFTS' && (
                                 <Badge variant="secondary" className={
                                   post.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 
                                   post.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                 }>
                                   {post.status === 'PENDING' ? 'Chờ duyệt' : post.status === 'REJECTED' ? 'Bị từ chối' : 'Đã duyệt'}
                                 </Badge>
                               )}
                               {activeTab === 'MANAGER_TASKS' && (
                                 <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Chờ duyệt</Badge>
                               )}
                             </div>
                        </div>
                        
                        <div className="p-4 flex-1 flex flex-col">
                            <h3 className={`font-bold mb-2 line-clamp-2 ${post.visible === false ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                              {post.title}
                            </h3>
                            
                            {/* 👉 ĐÃ THÊM: Hiển thị tên người duyệt (chỉ trong nội bộ Admin) */}
                            {post.reviewerId && (
                              <div className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded w-fit mb-3 flex items-center gap-1.5">
                                <User size={12}/>
                                <span>Phụ trách duyệt:</span> 
                                <span className="font-bold">{getReviewerName(post.reviewerId)}</span>
                              </div>
                            )}

                            {post.status === 'REJECTED' && post.rejectionReason && (
                              <div className="bg-red-50 text-red-600 text-xs p-2 rounded mb-2 border border-red-100">
                                <span className="font-bold">Lý do:</span> {post.rejectionReason}
                              </div>
                            )}

                            <div className="text-xs text-gray-400 mb-4 flex items-center gap-1 mt-auto">
                              <Calendar size={12}/> {new Date(post.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})} - {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                            </div>
                            
                            <div className="mt-auto flex gap-2 pt-3 border-t">
                                
                                {activeTab === 'LIVE' && (
                                  <>
                                    <Button variant="outline" size="sm" className="flex-1 text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => handleEditPost(post, 'LIVE')}>
                                      <Edit className="w-3 h-3 mr-1"/> Sửa (Tạo nháp)
                                    </Button>
                                    <Button variant="ghost" size="sm" className={post.visible ? "text-gray-500" : "text-green-600"} onClick={() => toggleVisibility(post.id)}>
                                      {post.visible ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(post.id, false)}><Trash2 className="w-4 h-4"/></Button>
                                  </>
                                )}

                                {activeTab === 'MY_DRAFTS' && (
                                  <>
                                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEditPost(post, 'DRAFT')}>
                                      <Edit className="w-3 h-3 mr-1"/> Sửa lại
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(post.id, true)}><Trash2 className="w-4 h-4"/></Button>
                                  </>
                                )}

                                {activeTab === 'MANAGER_TASKS' && (
                                  <>
                                    <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleApprove(post.id)}>
                                      <CheckCircle2 className="w-4 h-4 mr-1"/> Duyệt
                                    </Button>
                                    <Button variant="outline" size="sm" className="flex-1 text-red-600 border-red-200 hover:bg-red-50" onClick={() => setRejectModalId(post.id)}>
                                      <XCircle className="w-4 h-4 mr-1"/> Từ chối
                                    </Button>
                                  </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {filteredPosts.length === 0 && (
                  <div className="col-span-full text-center py-20 bg-white rounded-xl border-2 border-dashed">
                    <AlertCircle className="mx-auto w-8 h-8 text-gray-300 mb-2"/>
                    <p className="text-gray-400">Không tìm thấy bài viết nào trong mục này.</p>
                  </div>
                )}
             </div>
        )}

        {viewMode === 'form' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-2 pb-20">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardContent className="p-6">
                            <Label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Tiêu đề</Label>
                            <Input className="text-2xl font-bold border-none px-0 shadow-none h-auto py-1 focus-visible:ring-0" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} placeholder="Nhập tiêu đề..."/>
                        </CardContent>
                    </Card>
                    <Card className="min-h-[600px] flex flex-col">
                        <CardHeader className="border-b bg-gray-50/50 py-3"><CardTitle className="text-base">Nội dung chi tiết</CardTitle></CardHeader>
                        <CardContent className="p-6 flex-1"><Editor value={formData.content} onChange={(val) => setFormData({...formData, content: val})} /></CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader><CardTitle className="text-base">Cấu hình xuất bản</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Button variant="outline" className="flex-1" onClick={() => setPreviewData(formData as unknown as Post)}><Eye size={14} className="mr-2"/> Xem trước</Button>
                                <Button onClick={handleSave} disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700">
                                    {loading ? <Loader2 className="animate-spin mr-2"/> : <Save className="mr-2 w-4 h-4"/>} 
                                    {approvalEnabled ? "Gửi phê duyệt" : "Lưu & đăng ngay"}
                                </Button>
                            </div>

                            <div className="pt-4 border-t space-y-5">
                                <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 space-y-4">
                                    <div className="flex items-center gap-2 mb-2 text-blue-800">
                                        <Clock size={16} />
                                        <span className="font-bold text-sm">Thời gian hiển thị</span>
                                    </div>
                                    <div>
                                        <Label className="text-xs font-bold text-gray-600 mb-1 block">Thời gian Đăng bài</Label>
                                        <div className="flex gap-2">
                                            <Input 
                                                type="date" 
                                                value={formData.createdAt.split('T')[0] || ""}
                                                onChange={(e) => setFormData({...formData, createdAt: `${e.target.value}T${formData.createdAt.split('T')[1] || "00:00"}`})}
                                                className="h-9 text-sm font-mono text-gray-700 flex-1"
                                            />
                                            <Custom24hTimePicker 
                                                value={formData.createdAt.split('T')[1] || "00:00"}
                                                onChange={(newTime) => {
                                                    const datePart = formData.createdAt.split('T')[0] || formatForDateTimeLocal(new Date().toISOString()).split('T')[0];
                                                    setFormData({...formData, createdAt: `${datePart}T${newTime}`});
                                                }}
                                            />
                                        </div>
                                    </div>
                                    
                                    {editingId && (
                                        <div>
                                            <Label className="text-xs font-bold text-gray-600 mb-1 block">Thời gian Cập nhật</Label>
                                            <div className="flex gap-2">
                                                <Input 
                                                    type="date" 
                                                    value={formData.updatedAt.split('T')[0] || ""}
                                                    onChange={(e) => setFormData({...formData, updatedAt: `${e.target.value}T${formData.updatedAt.split('T')[1] || "00:00"}`})}
                                                    className="h-9 text-sm font-mono text-gray-700 flex-1"
                                                />
                                                <Custom24hTimePicker 
                                                    value={formData.updatedAt.split('T')[1] || "00:00"}
                                                    onChange={(newTime) => {
                                                        const datePart = formData.updatedAt.split('T')[0] || formatForDateTimeLocal(new Date().toISOString()).split('T')[0];
                                                        setFormData({...formData, updatedAt: `${datePart}T${newTime}`});
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <Label className="text-xs font-bold mb-1 block">Loại bài</Label>
                                    <select className="w-full border rounded p-2 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-blue-200" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value as any})}>
                                        <option value="post">Tin tức (Post)</option>
                                        <option value="page">Trang tĩnh (Static Page)</option>
                                    </select>
                                </div>

                                {approvalEnabled && (
                                    <div>
                                        <Label className="text-xs font-bold mb-1 block text-blue-700">Người duyệt <span className="text-red-500">*</span></Label>
                                        <select
                                            className="w-full border rounded p-2 text-sm bg-blue-50 outline-none focus:ring-2 focus:ring-blue-400"
                                            value={formData.reviewerId}
                                            onChange={(e) => setFormData({...formData, reviewerId: e.target.value})}
                                        >
                                            <option value="">-- Chọn người phê duyệt --</option>
                                            {reviewers.map(u => <option key={u.id} value={u.id}>{u.username || u.email}</option>)}
                                        </select>
                                    </div>
                                )}

                                <div>
                                    <Label className="text-xs font-bold mb-1 block">Đường dẫn (Slug)</Label>
                                    <div className="relative">
                                        <Input value={formData.slug} disabled={currentTagType === 'STATIC'} onChange={(e) => setFormData({...formData, slug: e.target.value})} className={`${currentTagType === 'STATIC' ? 'bg-yellow-50 text-gray-500' : 'bg-white'} font-mono text-xs pr-8`} placeholder="tieu-de-bai-viet"/>
                                        {currentTagType === 'STATIC' && <Lock size={12} className="absolute right-3 top-3 text-gray-400"/>}
                                    </div>
                                </div>

                                {currentTagType === 'POST' && (
                                    <div>
                                        <Label className="text-xs font-bold mb-1 block text-blue-700">Danh mục (Có thể chọn nhiều)</Label>
                                        <div className="border rounded-md p-2 h-[200px] overflow-y-auto bg-gray-50 space-y-1">
                                            {tags.map(t => (
                                                <div key={t.id} onClick={() => {
                                                        let newIds = [...formData.tagIds];
                                                        if (newIds.includes(t.id)) newIds = newIds.filter(id => id !== t.id);
                                                        else {
                                                            newIds.push(t.id);
                                                            if (t.isChild && t.parentId && !newIds.includes(t.parentId)) newIds.push(t.parentId);
                                                        }
                                                        setFormData({...formData, tagIds: newIds});
                                                    }} className={`text-sm p-2 rounded cursor-pointer flex items-center transition-colors border border-transparent ${t.isChild ? 'ml-4' : 'font-bold'} ${formData.tagIds.includes(t.id) ? 'bg-blue-100 text-blue-800 border-blue-200 shadow-sm' : 'hover:bg-white'}`}>
                                                    {t.isChild && <CornerDownRight className="w-3 h-3 text-gray-400 mr-1.5 shrink-0" />}
                                                    <div className={`w-4 h-4 border rounded flex items-center justify-center shrink-0 mr-2 transition-colors ${formData.tagIds.includes(t.id) ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}>
                                                        {formData.tagIds.includes(t.id) && <Check size={12} className="text-white"/>}
                                                    </div>
                                                    <span className="flex-1 select-none">{t.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <Label className="text-xs font-bold mb-1 block">Ảnh đại diện (Thumbnail)</Label>
                                    <ImageSourcePicker
                                        disabled={isUploading}
                                        onFileSelected={processImage}
                                        onLibrarySelected={(url) => setFormData((current) => ({...current, thumbnail: url}))}
                                    >
                                    {(open) => (
                                    <div className={`mt-1 border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-colors cursor-pointer relative overflow-hidden group ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'} ${isUploading ? 'opacity-50 pointer-events-none' : ''}`} onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files && e.dataTransfer.files[0]) processImage(e.dataTransfer.files[0]); }} onClick={open}>
                                        {isUploading ? (
                                            <div className="flex flex-col items-center text-blue-600 py-6"><Loader2 className="w-8 h-8 animate-spin mb-2" /><span className="text-sm font-medium">Đang tải ảnh lên...</span></div>
                                        ) : formData.thumbnail ? (
                                            <>
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={formData.thumbnail} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white"><UploadCloud className="w-8 h-8 mb-2"/><span className="text-sm font-bold">Bấm để chọn nguồn ảnh</span></div>
                                            </>
                                        ) : (
                                            <div className="py-4 flex flex-col items-center text-gray-400"><UploadCloud className={`w-10 h-10 mb-3 transition-colors ${isDragging ? 'text-blue-500' : 'text-gray-300'}`}/><span className="text-sm font-bold text-gray-600">Kéo thả hoặc bấm để chọn nguồn ảnh</span></div>
                                        )}
                                    </div>
                                    )}
                                    </ImageSourcePicker>
                                    <div className="relative mt-4">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><ImageIcon className="h-4 w-4 text-gray-400" /></div>
                                        <Input value={formData.thumbnail} onChange={e => setFormData({...formData, thumbnail: e.target.value})} placeholder="Dán link ảnh vào đây..." className="pl-9 text-xs font-mono text-blue-600 focus:ring-blue-500"/>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
             </div>
        )}

        {/* MODAL XEM TRƯỚC */}
        {previewData && (
            <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-4xl h-[90vh] rounded-xl flex flex-col overflow-hidden shadow-2xl">
                    <div className="flex justify-between items-center p-4 border-b bg-gray-50">
                        <h2 className="font-bold flex items-center gap-2 text-gray-700"><Eye size={18}/> Xem trước giao diện</h2>
                        <Button variant="ghost" size="icon" onClick={() => setPreviewData(null)}><X/></Button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-8 md:p-12">
                        <h1 className="text-4xl font-extrabold mb-6 text-gray-900 leading-tight">{previewData.title}</h1>
                        <div className="flex items-center gap-4 text-gray-400 mb-8 border-b pb-4">
                          <span className="flex items-center gap-1"><Calendar size={14}/> {new Date(previewData.createdAt || Date.now()).toLocaleDateString('vi-VN')}</span>
                          <Badge>Bản nháp</Badge>
                        </div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {previewData.thumbnail && <img src={previewData.thumbnail} alt="" className="w-full h-auto rounded-xl shadow-lg mb-10 max-h-[500px] object-cover"/>}
                        <div className="editor-content prose prose-slate max-w-none w-full" dangerouslySetInnerHTML={{__html: previewData.content}}></div>
                    </div>
                </div>
            </div>
        )}

        {/* MODAL TỪ CHỐI BÀI */}
        {rejectModalId && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110]">
              <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-2xl">
                <h3 className="text-lg font-bold mb-2">Lý do từ chối bài viết</h3>
                <p className="text-sm text-gray-500 mb-4">Ghi chú này sẽ được gửi lại cho người viết để họ chỉnh sửa.</p>
                <textarea 
                  className="w-full border border-gray-300 rounded-lg p-3 h-28 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 resize-none mb-4"
                  placeholder="VD: Sai chính tả, sai danh mục..."
                  value={rejectReason} onChange={e => setRejectReason(e.target.value)} 
                />/
                <div className="flex justify-end gap-3">
                  <button onClick={() => setRejectModalId(null)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition">Hủy</button>
                  <button onClick={submitReject} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition">Xác nhận trả</button>
                </div>
              </div>
            </div>
        )}

      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-gray-400">Đang chuẩn bị trình quản lý...</div>}>
      <UnifiedManager />
    </Suspense>
  );
}
