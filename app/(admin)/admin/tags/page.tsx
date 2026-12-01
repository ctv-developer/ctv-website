"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation"; 
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { 
  GripVertical, Pencil, Trash2, Plus, Save, 
  CornerDownRight, FolderTree, RefreshCw, FileText, 
  FilePlus, X, Globe, Link as LinkIcon 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

// --- TYPES ---
type UITag = {
  id: string;
  name: string;
  slug: string;
  showOnNavbar?: boolean; 
  type?: 'POST' | 'STATIC' | 'LINK';
  order?: number;         
  parentId?: string | null; 
  isChild: boolean;       
  children?: UITag[];     
};

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const generateSlug = (str: string) => {
    if (!str) return "";
    return str
        .toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .replace(/[^a-z0-9\s-\/]/g, "") 
        .trim()
        .replace(/[\s-]+/g, "-")
        .replace(/\-\//g, "/") 
        .replace(/\/\-/g, "/");
};

export default function AdminTagsPage() {
  const router = useRouter();
  const [tags, setTags] = useState<UITag[]>([]); 
  const [parentOptions, setParentOptions] = useState<UITag[]>([]); 
  const [loading, setLoading] = useState(true);

  // Form State
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [showOnNavbar, setShowOnNavbar] = useState(true);
  const [parentId, setParentId] = useState<string>(""); 
  const [tagType, setTagType] = useState<'POST' | 'STATIC' | 'LINK'>('POST');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [inheritParentSlug, setInheritParentSlug] = useState(false);
  const [selectedTag, setSelectedTag] = useState<UITag | null>(null);

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true" 
    };
  };

  const handleFetchError = (status: number) => {
      if (status === 401 || status === 403) {
          alert("Phiên đăng nhập hết hạn hoặc không có quyền!");
          router.push("/login");
          return true; 
      }
      return false; 
  };

  const loadTags = async () => {
    try {
      setLoading(true);
      // 👉 QUAN TRỌNG: SỬA ĐƯỜNG DẪN TỪ /public/navbar-tags SANG /admin/tags/tree
      // Điều này đảm bảo Admin lấy ĐỦ 100% data, không phân biệt showOnNavbar
      const res = await fetch(`${BASE_URL}/admin/tags/tree`, {
        headers: getAuthHeaders() // Sửa thành getAuthHeaders vì gọi API Admin cần Token
      });
      
      if (!res.ok) throw new Error("Failed to fetch");
      const treeData = await res.json();
      
      const flatList: UITag[] = [];
      const parents: UITag[] = [];

      treeData.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));

      treeData.forEach((parent: any) => {
          const parentObj = { ...parent, isChild: false, parentId: null };
          flatList.push(parentObj);
          parents.push(parentObj);

          if (parent.children && parent.children.length > 0) {
              parent.children.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
              parent.children.forEach((child: any) => {
                  flatList.push({
                      ...child,
                      isChild: true,
                      parentId: parent.id, 
                      showOnNavbar: child.showOnNavbar ?? true 
                  });
              });
          }
      });
      
      setTags(flatList);
      setParentOptions(parents); 
    } catch (error) {
      console.error("Lỗi tải tags:", error);
      // Nếu API lỗi, thử fallback gọi thẳng bảng gốc nếu bạn chưa viết API tree cho Admin
      fallbackLoadTags();
    } finally {
      setLoading(false);
    }
  };

  // Hàm dự phòng (Fallback): Nếu bạn chưa code API `/admin/tags/tree` trong Spring Boot, 
  // thì frontend sẽ gọi API gốc `/admin/tags` rồi tự ghép cây.
  const fallbackLoadTags = async () => {
      try {
        const res = await fetch(`${BASE_URL}/admin/tags`, { headers: getAuthHeaders() });
        if (!res.ok) return;
        const allTags = await res.json();
        
        const flatList: UITag[] = [];
        const parents: UITag[] = [];
        
        // Lọc Cha
        const parentTags = allTags.filter((t: any) => !t.parentTagId && t.parentTagId === null).sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        
        parentTags.forEach((parent: any) => {
            const parentObj = { ...parent, isChild: false, parentId: null };
            flatList.push(parentObj);
            parents.push(parentObj);
            
            // Lọc Con
            const children = allTags.filter((t: any) => t.parentTagId === parent.id).sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
            children.forEach((child: any) => {
                flatList.push({ ...child, isChild: true, parentId: parent.id, showOnNavbar: child.showOnNavbar ?? true });
            });
        });
        
        setTags(flatList);
        setParentOptions(parents);
      } catch (e) {
          console.error("Fallback load failed", e);
      }
  };

  useEffect(() => {
    loadTags();
  }, []);

  const updateSlugAuto = (currentName: string, currentParentId: string, isInherit: boolean) => {
      if (tagType === 'LINK') return;

      let base = generateSlug(currentName);
      if (isInherit && currentParentId) {
          const parent = parentOptions.find(p => p.id === currentParentId);
          if (parent) base = `${parent.slug}/${base}`;
      }
      setSlug(base);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newName = e.target.value;
      setName(newName);
      if (!isSlugManual && tagType !== 'LINK') {
          updateSlugAuto(newName, parentId, inheritParentSlug);
      }
  };

  const handleParentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newParentId = e.target.value;
      setParentId(newParentId);
      if (!isSlugManual && tagType !== 'LINK') {
          updateSlugAuto(name, newParentId, inheritParentSlug);
      }
  };

  const toggleInheritSlug = () => {
      if (tagType === 'LINK') return; 
      const newVal = !inheritParentSlug;
      setInheritParentSlug(newVal);
      setIsSlugManual(false);
      updateSlugAuto(name, parentId, newVal);
  };

  const handleSave = async () => {
    if (!name.trim()) return alert("Vui lòng nhập tên tag");

    try {
      let res;
      const isChild = parentId && parentId !== "";
      
      let finalSlug = slug.trim();
      
      if (tagType === 'LINK') {
          if (!finalSlug) return alert("Vui lòng nhập đường dẫn URL hợp lệ!");
          if (!/^https?:\/\//i.test(finalSlug)) {
              finalSlug = `https://${finalSlug}`;
          }
      } else {
          finalSlug = finalSlug ? generateSlug(finalSlug) : generateSlug(name);
      }

      const payload: any = {
          name,
          slug: finalSlug, 
          type: tagType,
          showOnNavbar: showOnNavbar
      };

      if (isChild) {
          payload.parentTagId = parentId;
          const url = editingId 
            ? `${BASE_URL}/admin/tags/details/${editingId}` 
            : `${BASE_URL}/admin/tags/details`;
          const method = editingId ? "PUT" : "POST";
          
          res = await fetch(url, { method, headers: getAuthHeaders(), body: JSON.stringify(payload) });
      } else {
          if (!editingId) payload.order = tags.filter(t => !t.isChild).length;
          const url = editingId 
            ? `${BASE_URL}/admin/tags/${editingId}` 
            : `${BASE_URL}/admin/tags`;
          const method = editingId ? "PUT" : "POST";
          
          res = await fetch(url, { method, headers: getAuthHeaders(), body: JSON.stringify(payload) });
      }

      if (handleFetchError(res.status)) return;
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText);
      }
      
      alert("Lưu thành công!");
      cancelEdit();
      loadTags(); 
    } catch (error) {
      alert("Lỗi lưu dữ liệu: " + error);
    }
  };

  const startEdit = (tag: UITag) => {
    setEditingId(tag.id);
    setName(tag.name);
    setSlug(tag.slug);
    setIsSlugManual(true);
    setParentId(tag.isChild ? (tag.parentId || "") : "");
    setShowOnNavbar(tag.showOnNavbar ?? true);
    setTagType(tag.type || 'POST');
    setInheritParentSlug(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setName(""); setSlug(""); setIsSlugManual(false); setShowOnNavbar(true);
    setParentId(""); setTagType('POST'); setEditingId(null); setInheritParentSlug(false);
  };

  const removeTag = async (tag: UITag) => {
    if (!confirm(`Lưu ý: Xóa danh mục "${tag.name}" có thể làm mất liên kết các bài viết thuộc mục này. Bạn chắc chắn chứ?`)) return;
    
    const url = tag.isChild 
      ? `${BASE_URL}/admin/tags/details/${tag.id}` 
      : `${BASE_URL}/admin/tags/${tag.id}`;
      
    try {
      const res = await fetch(url, { method: "DELETE", headers: getAuthHeaders() });
      if (handleFetchError(res.status)) return;
      if (!res.ok) throw new Error("Xóa không thành công");
      
      alert("Đã xóa danh mục");
      loadTags();
    } catch (error) { alert("Lỗi khi xóa tag: " + error); }
  };

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.index === destination.index) return;

    const draggedItem = tags[source.index];

    if (!draggedItem.isChild) {
        // --- XỬ LÝ KÉO THẢ TAG CHA ---
        const parentTags = tags.filter(t => !t.isChild);
        const draggedParentIndex = parentTags.findIndex(t => t.id === draggedItem.id);
        
        const destItem = tags[destination.index];
        let destParentIndex = parentTags.findIndex(t => t.id === destItem.id);
        if (destParentIndex === -1 && destItem.isChild) {
            destParentIndex = parentTags.findIndex(t => t.id === destItem.parentId);
        }

        if (draggedParentIndex === destParentIndex) return;

        const newParents = Array.from(parentTags);
        const [moved] = newParents.splice(draggedParentIndex, 1);
        newParents.splice(destParentIndex, 0, moved);

        const newTagsList: UITag[] = [];
        newParents.forEach(p => {
            newTagsList.push(p);
            newTagsList.push(...tags.filter(t => t.isChild && t.parentId === p.id));
        });
        
        // CẬP NHẬT CẢ tags LẪN parentOptions
        setTags(newTagsList); 
        setParentOptions(newParents); 

        try {
            const orderedIds = newParents.map(t => t.id);
            const res = await fetch(`${BASE_URL}/admin/tags/reorder`, {
                method: "PUT", 
                headers: getAuthHeaders(),
                body: JSON.stringify(orderedIds)
            });
            if (!res.ok) throw new Error();
        } catch (e) { 
            alert("Lỗi khi lưu vị trí sắp xếp Cha"); 
            loadTags();
        }
    } 
    else {
        // --- XỬ LÝ KÉO THẢ TAG CON ---
        const currentParentId = draggedItem.parentId;
        const siblings = tags.filter(t => t.isChild && t.parentId === currentParentId);
        const draggedChildIndex = siblings.findIndex(t => t.id === draggedItem.id);

        const destItem = tags[destination.index];
        let destChildIndex = siblings.findIndex(t => t.id === destItem.id);

        if (destChildIndex === -1) {
            const isMovingDown = destination.index > source.index;
            destChildIndex = isMovingDown ? siblings.length - 1 : 0;
        }

        if (draggedChildIndex === destChildIndex) return;

        const newSiblings = Array.from(siblings);
        const [moved] = newSiblings.splice(draggedChildIndex, 1);
        newSiblings.splice(destChildIndex, 0, moved);

        // Tạo danh sách mới hoàn toàn
        const newTagsList = tags.map(t => {
            if (t.isChild && t.parentId === currentParentId) {
                return newSiblings.shift()!; // Đẩy từ từ danh sách đã sort vào
            }
            return t;
        });

        // Cập nhật lại UI lập tức
        setTags([...newTagsList]); 

        try {
            const orderedChildIds = newTagsList.filter(t => t.isChild && t.parentId === currentParentId).map(t => t.id);
            const res = await fetch(`${BASE_URL}/admin/tags/reorder`, { 
                method: "PUT", 
                headers: getAuthHeaders(),
                body: JSON.stringify(orderedChildIds)
            });
            if (!res.ok) throw new Error();
        } catch (e) { 
            alert("Lỗi khi lưu vị trí sắp xếp Con"); 
            loadTags();
        }
    }
  };

  const toggleNavbar = async (tag: UITag, newValue: boolean) => {
    // 1. Cập nhật state UI ngay lập tức
    setTags(prev => prev.map(t => t.id === tag.id ? { ...t, showOnNavbar: newValue } : t));

    try {
        const url = tag.isChild ? `${BASE_URL}/admin/tags/details/${tag.id}` : `${BASE_URL}/admin/tags/${tag.id}`;
        const payload = { 
            name: tag.name, 
            slug: tag.slug, 
            parentTagId: tag.parentId, 
            type: tag.type,
            showOnNavbar: newValue 
        };

        const res = await fetch(url, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify(payload),
        });

        if (handleFetchError(res.status)) return;
        if (!res.ok) throw new Error();
        
        // CÓ THỂ BỎ QUA loadTags() Ở ĐÂY VÌ STATE UI ĐÃ ĐƯỢC CẬP NHẬT Ở DÒNG ĐẦU.
        // loadTags(); 
    } catch (error) { 
        alert("Lỗi kết nối, đang hoàn tác...");
        setTags(prev => prev.map(t => t.id === tag.id ? { ...t, showOnNavbar: !newValue } : t));
    }
  };

  const handleTagClick = (tag: UITag) => {
    if (tag.type === 'LINK') {
        window.open(tag.slug, '_blank');
        return;
    }

    if (['tin-tuc', 'news'].includes(tag.slug)) return router.push('/admin/posts');
    if (['tuyen-dung', 'recruitment'].includes(tag.slug)) return router.push('/admin/recruitment');
    
    if (tag.type === 'STATIC') {
        navigateToPost('single', tag.id);
    } else {
        setSelectedTag(tag);
    }
  };

  const navigateToPost = (type: 'single' | 'multi', tagId?: string) => {
    const id = tagId || selectedTag?.id;
    if (!id) return;
    const url = `/admin/posts?tagId=${id}&type=${type}`;
    router.push(url);
    setSelectedTag(null); 
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 relative">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <FolderTree className="w-8 h-8 text-blue-600"/> 
        Quản lý Danh mục (Tags)
      </h1>

      <Card className={`transition-all ${editingId ? "border-blue-500 ring-1 ring-blue-200" : ""}`}>
        <CardContent className="p-5 space-y-4">
          <div className="flex justify-between items-center mb-2">
             <h3 className={`font-semibold text-sm uppercase ${editingId ? "text-blue-600" : "text-gray-500"}`}>
                {editingId ? "Chỉnh sửa Danh mục" : "Thêm Danh mục Mới"}
             </h3>
             {editingId && (
                <Button variant="ghost" size="sm" onClick={cancelEdit} className="text-red-500 h-8">Hủy bỏ</Button>
             )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="col-span-1">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Tên hiển thị</label>
                <Input placeholder="Ví dụ: Tin trong nước" value={name} onChange={handleNameChange} />
            </div>

            <div className="col-span-1">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">
                    {tagType === 'LINK' ? 'Đường dẫn (URL)' : 'Slug (URL)'}
                </label>
                <Input 
                    placeholder={tagType === 'LINK' ? "https://..." : "tin-trong-nuoc"} 
                    value={slug} 
                    onChange={(e) => { 
                      setSlug(e.target.value); 
                      setIsSlugManual(true); 
                    }} 
                    className="bg-gray-50 font-mono text-xs text-blue-600"
                />
                {parentId && tagType !== 'LINK' && (
                    <div 
                        className="flex items-center gap-1.5 mt-2.5 cursor-pointer hover:bg-gray-50 p-1 -ml-1 rounded transition-colors" 
                        onClick={(e) => { e.preventDefault(); toggleInheritSlug(); }}
                    >
                        <Checkbox checked={inheritParentSlug} className="w-3.5 h-3.5" />
                        <span className="text-[10px] text-gray-500 font-bold whitespace-nowrap">Nối URL mục Cha (VD: cha/con)</span>
                    </div>
                )}
            </div>

            <div className="col-span-1">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Danh mục Cha</label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  value={parentId}
                  onChange={handleParentChange}
                >
                  <option value="">-- Là Danh Mục Gốc --</option>
                  {parentOptions.filter(p => p.id !== editingId).map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
            </div>

            <div className="col-span-1">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Loại nội dung</label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-yellow-50 font-medium"
                  value={tagType}
                  onChange={(e) => {
                      const newType = e.target.value as 'POST' | 'STATIC' | 'LINK';
                      setTagType(newType);
                      if (newType === 'LINK') {
                          setIsSlugManual(true);
                          setInheritParentSlug(false);
                          setSlug("");
                      } else {
                          setIsSlugManual(false);
                          updateSlugAuto(name, parentId, inheritParentSlug);
                      }
                  }}
                >
                  <option value="POST">Danh sách bài viết</option>
                  <option value="STATIC">Trang tĩnh (1 bài duy nhất)</option>
                  <option value="LINK">Đường dẫn ngoài (Link)</option>
                </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setShowOnNavbar(!showOnNavbar)}>
                <Checkbox checked={showOnNavbar} onCheckedChange={(v: boolean) => setShowOnNavbar(v)} />
                <span className="text-sm font-medium text-gray-700 select-none">Hiển thị trên Menu chính</span>
            </div>

            <Button onClick={handleSave} disabled={loading} className={editingId ? "bg-blue-600 hover:bg-blue-700" : "bg-black hover:bg-gray-800"}>
                {editingId ? <><Save className="w-4 h-4 mr-2"/> Cập nhật</> : <><Plus className="w-4 h-4 mr-2"/> Thêm mới</>}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* DANH SÁCH TAGS */}
      <Card>
        <CardContent className="p-0 overflow-auto">
          {loading ? (
             <div className="py-12 text-center text-gray-500 flex flex-col items-center">
                 <RefreshCw className="w-6 h-6 animate-spin mb-2"/> Đang tải dữ liệu...
             </div>
          ) : (
            <DragDropContext onDragEnd={onDragEnd}>
              <table className="w-full text-sm min-w-[600px]">
                <thead className="bg-gray-100 text-gray-600 font-medium border-b">
                  <tr>
                    <th className="w-10 py-3"></th>
                    <th className="text-left py-3 px-2">Tên Danh Mục</th>
                    <th className="text-left hidden sm:table-cell">Slug / Link</th>
                    <th className="text-center w-24">Loại</th>
                    <th className="text-center w-24">Navbar</th>
                    <th className="text-right px-4 w-32">Thao tác</th>
                  </tr>
                </thead>
         
                <Droppable droppableId="flat-tags-list">
                  {(provided) => (
                    <tbody ref={provided.innerRef} {...provided.droppableProps} className="divide-y divide-gray-100">
                      {tags.map((tag, index) => (
                        <Draggable key={tag.id} draggableId={tag.id} index={index}>
                          {(provided, snapshot) => (
                            <tr
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`group transition-colors ${
                                snapshot.isDragging 
                                  ? "bg-blue-50 border-l-4 border-l-blue-500 shadow-lg relative z-10" 
                                  : (tag.isChild ? "bg-gray-50/50 hover:bg-gray-100 border-l-4 border-l-transparent" : "bg-white hover:bg-gray-50 border-l-4 border-l-transparent")
                              }`}
                            >
                              <td className="py-3 text-center cursor-grab active:cursor-grabbing" {...provided.dragHandleProps}>
                                  <GripVertical className={`w-4 h-4 mx-auto ${tag.isChild ? "text-gray-200 group-hover:text-gray-400" : "text-gray-300 group-hover:text-gray-600"}`} />
                              </td>
                              
                              <td className="py-2 px-2">
                                {tag.isChild ? (
                                    <div className="flex items-center gap-2 pl-8 border-l-2 border-gray-200 ml-4 h-full py-1">
                                        <CornerDownRight className="w-3 h-3 text-gray-400" />
                                        <span className="text-sm text-gray-700 cursor-pointer hover:text-blue-600 hover:font-bold transition-all" onClick={() => handleTagClick(tag)}>
                                            {tag.name}
                                        </span>
                                        {tag.type === 'STATIC' && <Globe className="w-3 h-3 text-orange-500"/>}
                                        {tag.type === 'LINK' && <LinkIcon className="w-3 h-3 text-green-500"/>}
                                    </div>
                                ) : (
                                    <>
                                        <div 
                                            className="font-bold text-gray-800 text-base cursor-pointer hover:text-blue-600 hover:underline flex items-center gap-2 w-fit"
                                            onClick={() => handleTagClick(tag)} 
                                        >
                                            {tag.name}
                                            {tag.type === 'STATIC' ? <Globe className="w-3.5 h-3.5 text-orange-500"/> : tag.type === 'LINK' ? <LinkIcon className="w-3.5 h-3.5 text-green-500"/> : <FileText className="w-3.5 h-3.5 text-blue-400"/>}
                                        </div>
                                        {(() => {
                                            const childCount = tags.filter(t => t.isChild && t.parentId === tag.id).length;
                                            if (childCount > 0) return <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-500 mt-1 inline-block uppercase font-bold">{childCount} danh mục con</span>;
                                            return null;
                                        })()}
                                    </>
                                )}
                              </td>
                              
                              <td className={`hidden sm:table-cell text-gray-400 font-mono text-xs ${tag.isChild ? 'pl-8' : ''}`}>
                                  {tag.type === 'LINK' ? <span className="text-green-600 underline truncate max-w-[200px] inline-block">{tag.slug}</span> : tag.slug}
                              </td>
                              
                              <td className="text-center">
                                {tag.isChild ? (
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase font-bold ${
                                      tag.type === 'STATIC' ? 'bg-orange-50 text-orange-600 border-orange-200' 
                                      : tag.type === 'LINK' ? 'bg-green-50 text-green-600 border-green-200'
                                      : 'bg-gray-100 text-gray-500 border-gray-200'
                                    }`}>
                                        {tag.type === 'STATIC' ? 'Tĩnh' : tag.type === 'LINK' ? 'Link Ngoài' : 'Post'}
                                    </span>
                                ) : (
                                    <Badge variant="outline" className={
                                      tag.type === 'STATIC' ? 'bg-orange-50 text-orange-600 border-orange-200' 
                                      : tag.type === 'LINK' ? 'bg-green-50 text-green-600 border-green-200'
                                      : 'bg-blue-50 text-blue-600 border-blue-200'
                                    }>
                                        {tag.type === 'STATIC' ? 'Tĩnh' : tag.type === 'LINK' ? 'Link Ngoài' : 'Post'}
                                    </Badge>
                                )}
                              </td>

                              <td className="text-center">
                                  <Checkbox 
                                      checked={!!tag.showOnNavbar} 
                                      onCheckedChange={(val) => toggleNavbar(tag, val as boolean)} 
                                      className={`${tag.isChild ? 'h-3.5 w-3.5' : ''} data-[state=checked]:bg-green-600`}
                                  />
                              </td>

                              <td className="text-right px-4">
                                {tag.isChild ? (
                                    <div className="flex justify-end gap-1">
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-blue-50" onClick={() => startEdit(tag)}><Pencil className="w-3.5 h-3.5 text-blue-600" /></Button>
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-red-600" onClick={() => removeTag(tag)}><Trash2 className="w-3.5 h-3.5" /></Button>
                                    </div>
                                ) : (
                                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" onClick={() => startEdit(tag)}><Pencil className="w-4 h-4" /></Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50" onClick={() => removeTag(tag)}><Trash2 className="w-4 h-4" /></Button>
                                    </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </tbody>
                  )}
                </Droppable>
              </table>
            </DragDropContext>
          )}
        </CardContent>
      </Card>
      
      {/* MODAL LỰA CHỌN KHI CLICK VÀO TAG POST */}
      {selectedTag && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
                    <h3 className="font-bold text-lg flex items-center gap-2"><FileText className="w-5 h-5"/> {selectedTag.name}</h3>
                    <button onClick={() => setSelectedTag(null)} className="hover:bg-blue-700 p-1 rounded-full"><X className="w-5 h-5"/></button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-center text-gray-600">Chọn hành động cho danh mục này:</p>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => navigateToPost('single')} className="p-4 border rounded-xl hover:bg-blue-50 hover:border-blue-500 flex flex-col items-center gap-2 transition-all">
                            <FilePlus className="w-8 h-8 text-blue-600"/> <span className="font-bold text-sm text-gray-700">Viết bài mới</span>
                        </button>
                        <button onClick={() => router.push(`/admin/posts?tagId=${selectedTag.id}`)} className="p-4 border rounded-xl hover:bg-purple-50 hover:border-purple-500 flex flex-col items-center gap-2 transition-all">
                             <span className="font-bold text-sm text-gray-700">Quản lý bài viết</span>
                        </button>
                    </div>
                    <Button variant="ghost" className="w-full mt-2" onClick={() => setSelectedTag(null)}>Đóng</Button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}