"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Loader2, AlertCircle, Calendar } from "lucide-react";
import { toast } from "sonner";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

function QuickReviewContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [postData, setPostData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Không tìm thấy mã xác thực (Token) trong đường dẫn.");
      setLoading(false);
      return;
    }

    const fetchPostByToken = async () => {
      try {
        // Gọi API Public (Không cần truyền Header Authorization)
        const res = await fetch(`${BASE_URL}/public/workflow/quick-review/${token}`);
        if (!res.ok) {
          throw new Error("Đường dẫn này đã hết hạn, đã được sử dụng hoặc không tồn tại.");
        }
        const data = await res.json();
        setPostData(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPostByToken();
  }, [token]);

  // Xử lý Duyệt hoặc Từ chối
  const handleAction = async (action: 'APPROVE' | 'REJECT') => {
    if (action === 'REJECT' && !rejectReason.trim()) {
      return toast.error("Vui lòng nhập lý do từ chối để tác giả chỉnh sửa.");
    }

    setActionLoading(true);
    try {
      // Gọi API Public để xử lý action dựa trên token
      const res = await fetch(`${BASE_URL}/public/workflow/quick-review/${token}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: action,
          reason: action === 'REJECT' ? rejectReason : null 
        })
      });

      if (!res.ok) throw new Error("Xử lý thất bại, có thể hệ thống đang lỗi hoặc link đã hết hạn.");
      
      setIsSuccess(true);
      toast.success(action === 'APPROVE' ? "Đã duyệt bài thành công!" : "Đã gửi yêu cầu chỉnh sửa.");
      
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-xl font-bold text-gray-800 mb-2">Liên kết không hợp lệ</h1>
        <p className="text-gray-600 text-center">{error}</p>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <CheckCircle2 className="w-20 h-20 text-green-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Xử lý thành công!</h1>
        <p className="text-gray-600 mb-6">Bạn đã hoàn tất việc phê duyệt. Vui lòng đóng tab này.</p>
        <Button onClick={() => window.close()}>Đóng cửa sổ</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* THANH CÔNG CỤ DUYỆT (Sticky trên cùng để dễ bấm) */}
        <div className="bg-white p-4 rounded-xl shadow-md border border-blue-100 flex flex-col sm:flex-row justify-between items-center gap-4 sticky top-4 z-50">
          <div>
            <h2 className="font-bold text-lg">Hành động duyệt</h2>
            <p className="text-xs text-gray-500">Người viết: {postData?.authorName || "Đang cập nhật"}</p>
          </div>
          
          {showRejectForm ? (
            <div className="flex-1 w-full flex gap-2 items-start">
              <textarea 
                className="flex-1 border rounded-md p-2 text-sm outline-none focus:ring-2 focus:ring-red-200" 
                placeholder="Nhập lý do từ chối (bắt buộc)..."
                rows={2}
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
              />
              <div className="flex flex-col gap-2 shrink-0">
                <Button size="sm" variant="destructive" onClick={() => handleAction('REJECT')} disabled={actionLoading}>
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Xác nhận trả bài'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowRejectForm(false)}>Hủy</Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-3 w-full sm:w-auto">
              <Button 
                variant="outline" 
                className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => setShowRejectForm(true)}
              >
                <XCircle className="w-4 h-4 mr-2"/> Từ chối
              </Button>
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={() => handleAction('APPROVE')}
                disabled={actionLoading}
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2"/>}
                Duyệt đăng ngay
              </Button>
            </div>
          )}
        </div>

        {/* NỘI DUNG BÀI VIẾT ĐỂ XEM TRƯỚC */}
        <Card className="shadow-lg overflow-hidden border-0">
          <div className="bg-slate-900 text-white p-4 text-center text-sm font-medium">
            Màn hình Xem trước Bài viết
          </div>
          <CardContent className="p-8 md:p-12 bg-white">
            <h1 className="text-4xl font-extrabold mb-6 text-gray-900 leading-tight">{postData?.title}</h1>
            
            <div className="flex items-center gap-4 text-gray-400 mb-8 border-b pb-4">
              <span className="flex items-center gap-1"><Calendar size={14}/> Đề xuất đăng: {new Date(postData?.createdAt).toLocaleString('vi-VN')}</span>
              <Badge variant="secondary">Lĩnh vực: {postData?.type === 'post' ? 'Tin tức' : 'Trang tĩnh'}</Badge>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            {postData?.thumbnail && (
              <img src={postData.thumbnail} alt="Cover" className="w-full h-auto rounded-xl shadow-sm mb-10 max-h-[500px] object-cover"/>
            )}
            
            {/* Vùng hiển thị nội dung HTML */}
            <div 
              className="editor-content prose prose-slate max-w-none w-full" 
              dangerouslySetInnerHTML={{ __html: postData?.content || "" }} 
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function QuickReviewPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-400"/></div>}>
      <QuickReviewContent />
    </Suspense>
  );
}