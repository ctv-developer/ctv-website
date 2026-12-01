"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Editor from "@/components/Editor";
import { ArrowLeft, Save, Image as ImageIcon, Plus, Trash2, Layers, FileText } from "lucide-react";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

type FlatTag = {
  id: string;
  name: string;
  isChild: boolean;
  parentId: string | null;
};

function CreatePostForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const initialTagId = searchParams.get("tagId");
  const postType = searchParams.get("type") as 'single' | 'multi' || 'single';

  // State cho Danh mục
  const [flatTags, setFlatTags] = useState<FlatTag[]>([]);
  const [selectedTagId, setSelectedTagId] = useState<string>("");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [loading, setLoading] = useState(false);

  const [singleContent, setSingleContent] = useState("");
  const [sections, setSections] = useState<{ title: string; content: string }[]>([
    { title: "", content: "" }
  ]);

  const getToken = () => {
    if (typeof window !== "undefined") {
        return localStorage.getItem("token") || "";
    }
    return "";
  };

  useEffect(() => {
    const token = getToken();
    const headers = { 
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true"
    };

    // Gọi API lấy cây danh mục để làm Dropdown phân cấp
    fetch(`${BASE_URL}/public/navbar-tags`, { headers })
      .then(res => {
          if (!res.ok) throw new Error("Lỗi tải danh mục");
          return res.json();
      })
      .then(tagsTree => {
          const flattened: FlatTag[] = [];
          
          // Trải phẳng cây thư mục, tạo phân cấp Cha/Con
          tagsTree.forEach((parent: any) => {
              flattened.push({ id: parent.id, name: parent.name, isChild: false, parentId: null });
              
              if (parent.children && parent.children.length > 0) {
                  parent.children.forEach((child: any) => {
                      flattened.push({ id: child.id, name: child.name, isChild: true, parentId: parent.id });
                  });
              }
          });
          
          setFlatTags(flattened);

          // Tự động gán danh mục nếu có tagId từ URL truyền sang
          if (initialTagId) {
              setSelectedTagId(initialTagId);
          }
      })
      .catch((err) => {
          console.error(err);
      });
  }, [initialTagId]);

  useEffect(() => {
    const newSlug = title
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    setSlug(newSlug);
  }, [title]);

  const addSection = () => {
    setSections([...sections, { title: "", content: "" }]);
  };

  const removeSection = (index: number) => {
    const newSections = [...sections];
    newSections.splice(index, 1);
    setSections(newSections);
  };

  const updateSection = (index: number, field: 'title' | 'content', value: string) => {
    const newSections = [...sections];
    newSections[index][field] = value;
    setSections(newSections);
  };

  const handleSubmit = async () => {
    if (!title) return alert("Vui lòng nhập tiêu đề bài viết!");
    if (!selectedTagId) return alert("Vui lòng chọn danh mục cho bài viết!");

    setLoading(true);
    const token = getToken();

    try {
      // Logic gộp ID: Lấy ID đang chọn + ID của mục Cha (nếu mục đang chọn là mục con)
      const selectedTagInfo = flatTags.find(t => t.id === selectedTagId);
      const tagIdsToSave: string[] = [selectedTagId];
      if (selectedTagInfo?.isChild && selectedTagInfo.parentId) {
          tagIdsToSave.push(selectedTagInfo.parentId);
      }

      const payload: any = {
        title,
        slug,
        thumbnail,
        tagIds: tagIdsToSave, // Đẩy lên mảng chứa cả Cha lẫn Con
        type: postType, 
      };

      if (postType === 'single') {
        payload.content = singleContent; 
      } else {
        payload.content = JSON.stringify(sections); 
      }

      const res = await fetch(`${BASE_URL}/admin/posts`, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true"
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || "Lỗi khi lưu bài viết");
      }

      alert("Thêm bài viết thành công!");
      router.push(`/admin/tags`); 
    } catch (error) {
      alert("Lỗi: " + error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 pb-20">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => router.back()}>
                <ArrowLeft className="w-5 h-5"/>
            </Button>
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Viết bài mới</h1>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                    Loại nội dung: <span className="uppercase font-bold text-orange-600">{postType === 'single' ? 'Bài viết chuẩn' : 'Nội dung đa mục (Blocks)'}</span>
                </p>
            </div>
        </div>
        <Button onClick={handleSubmit} disabled={loading} className="bg-blue-600 hover:bg-blue-700 shadow-md">
            <Save className="w-4 h-4 mr-2"/> {loading ? "Đang lưu..." : "Đăng bài"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CỘT TRÁI: THÔNG TIN CHUNG */}
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader><CardTitle className="text-base">Thông tin chung</CardTitle></CardHeader>
                <CardContent className="space-y-5">
                    {/* DROP DOWN CHỌN DANH MỤC PHÂN CẤP */}
                    <div>
                        <Label className="text-blue-700 font-bold">Chuyên mục đăng bài <span className="text-red-500">*</span></Label>
                        <select
                            className="w-full mt-1.5 h-11 rounded-md border border-gray-300 bg-white px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
                            value={selectedTagId}
                            onChange={(e) => setSelectedTagId(e.target.value)}
                        >
                            <option value="" disabled>-- Chọn danh mục --</option>
                            {flatTags.map(tag => (
                                <option 
                                    key={tag.id} 
                                    value={tag.id} 
                                    className={tag.isChild ? "text-gray-600 py-1" : "font-bold text-gray-900 py-2"}
                                >
                                    {/* Tạo hiệu ứng thụt lề cấp bậc trực quan */}
                                    {tag.isChild ? `\u00A0\u00A0\u00A0\u00A0↳ ${tag.name}` : `■ ${tag.name}`}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <Label>Tiêu đề bài viết</Label>
                        <Input 
                            placeholder="Nhập tiêu đề..." 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)} 
                            className="font-bold text-lg mt-1"
                        />
                    </div>
                    
                    <div>
                        <Label className="text-xs text-gray-500">Đường dẫn (Slug)</Label>
                        <Input value={slug} onChange={(e) => setSlug(e.target.value)} className="bg-gray-50 font-mono text-xs mt-1"/>
                    </div>
                    
                    <div>
                        <Label>Ảnh đại diện (Thumbnail)</Label>
                        <div className="mt-2 border-2 border-dashed border-gray-200 rounded-lg p-6 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-50 transition-colors cursor-pointer relative overflow-hidden group">
                            {thumbnail ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={thumbnail} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                            ) : (
                                <>
                                    <ImageIcon className="w-10 h-10 mb-2"/>
                                    <span className="text-xs">Nhập URL ảnh bên dưới</span>
                                </>
                            )}
                        </div>
                        <Input 
                            placeholder="https://..." 
                            className="mt-2" 
                            value={thumbnail}
                            onChange={(e) => setThumbnail(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>

        {/* CỘT PHẢI: SOẠN THẢO NỘI DUNG */}
        <div className="lg:col-span-2">
            <Card className="min-h-[500px] flex flex-col">
                <CardHeader className="border-b bg-gray-50/50">
                    <CardTitle className="flex items-center gap-2">
                        {postType === 'single' ? <FileText className="w-5 h-5 text-blue-500"/> : <Layers className="w-5 h-5 text-purple-500"/>}
                        Nội dung chi tiết
                    </CardTitle>
                </CardHeader>
                
                <CardContent className="p-6 flex-1">
                    
                    {/* --- TRƯỜNG HỢP 1: BÀI VIẾT ĐƠN (DÙNG EDITOR TIPTAP) --- */}
                    {postType === 'single' && (
                        <div className="space-y-2 h-full flex flex-col">
                            <Label>Nội dung bài viết</Label>
                            
                            <Editor 
                                value={singleContent}
                                onChange={(val) => setSingleContent(val)} 
                            />
                            <p className="text-xs text-gray-400 italic text-right">
                                Mẹo: Bôi đen chữ rồi bấm icon màu đỏ để tô màu.
                            </p>
                        </div>
                    )}

                    {/* --- TRƯỜNG HỢP 2: BÀI VIẾT ĐA MỤC (DÙNG EDITOR CHO TỪNG BLOCK) --- */}
                    {postType === 'multi' && (
                        <div className="space-y-6">
                            {sections.map((section, index) => (
                                <div key={index} className="border rounded-xl p-4 bg-gray-50 relative group hover:shadow-md transition-all">
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => removeSection(index)}>
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </div>
                                    
                                    <div className="mb-3 pr-10">
                                        <Label className="text-xs font-bold text-gray-500 uppercase">Mục {index + 1}: Tiêu đề</Label>
                                        <Input 
                                            placeholder={`Ví dụ: Lợi ích của dịch vụ...`}
                                            className="font-bold mt-1 bg-white"
                                            value={section.title}
                                            onChange={(e) => updateSection(index, 'title', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs font-bold text-gray-500 uppercase">Nội dung mục {index + 1}</Label>
                                        
                                        <div className="mt-1 bg-white">
                                            <Editor 
                                                value={section.content}
                                                onChange={(val) => updateSection(index, 'content', val)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <Button 
                                variant="outline" 
                                className="w-full border-dashed border-2 py-8 text-gray-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50"
                                onClick={addSection}
                            >
                                <Plus className="w-5 h-5 mr-2"/> Thêm mục nội dung mới
                            </Button>
                        </div>
                    )}

                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

export default function CreatePostPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Đang tải trang soạn thảo...</div>}>
      <CreatePostForm />
    </Suspense>
  );
}