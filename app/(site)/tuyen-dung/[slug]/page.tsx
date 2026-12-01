import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, DollarSign, Clock, Calendar, Briefcase, 
  ChevronLeft, Users, CheckCircle2, AlertCircle 
} from "lucide-react";
import ClientApplyButton from "./ApplyButton"; 
import { VndIcon } from "@/components/icon/VndIcon";

// --- TYPES ---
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
  createdAt: string;
};

// Lấy link API từ biến môi trường
const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const runtime = 'edge';
// --- FETCH DATA ---
async function getJobDetail(slug: string): Promise<Recruitment | null> {
  try {
    // Thay localhost bằng API_URL để chạy được trên mạng/ngrok
    const res = await fetch(`${API_URL}/public/recruitments/${slug}`, { 
      cache: "no-store",
      headers: {
        "ngrok-skip-browser-warning": "true", // Thêm để tránh lỗi ngrok
      }
    });
    if (!res.ok) return null;
    return res.json();
  } catch (e) { 
    return null; 
  }
}

// --- COMPONENT CHÍNH ---
export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await getJobDetail(slug);

  if (!job) {
    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center bg-gray-50 pt-24">
            <h1 className="text-2xl font-bold text-gray-400 mb-4">Tin tuyển dụng không tồn tại!</h1>
            <Link href="/tuyen-dung"><Button variant="outline">Quay lại danh sách</Button></Link>
        </div>
    );
  }

  const isExpired = new Date(job.deadline) < new Date() || job.status === 'expired';

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Breadcrumb */}
        <Link href="/tuyen-dung" className="inline-flex items-center text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
            <ChevronLeft size={16} className="mr-1"/> Quay lại danh sách việc làm
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* CỘT TRÁI: NỘI DUNG CHÍNH */}
            <div className="lg:col-span-2 space-y-6">
                
                {/* 1. Header Công Việc */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-blue-600"></div>
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-4 leading-tight">{job.title}</h1>
                    
                    <div className="flex flex-wrap gap-4 mt-6">
                        <BadgeInfo 
                            icon={<VndIcon size={18} className="text-green-600" />} 
                            text={job.salary} 
                            label="Mức lương" 
                        />
                        <BadgeInfo icon={<MapPin size={18} className="text-blue-500"/>} text={job.location} label="Địa điểm" />
                        <BadgeInfo icon={<Briefcase size={18} className="text-orange-500"/>} text={job.experience} label="Kinh nghiệm" />
                    </div>
                </div>

                {/* 2. Nội dung chi tiết */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-4 mb-6 flex items-center gap-2">
                        <CheckCircle2 className="text-blue-600"/> Mô tả công việc
                    </h2>
                    
                    <div 
                        className="prose prose-blue max-w-none text-gray-700
                            prose-headings:font-bold prose-headings:text-gray-900 
                            prose-p:leading-relaxed prose-li:marker:text-blue-500
                            [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                        dangerouslySetInnerHTML={{ __html: job.content }} 
                    />
                </div>
            </div>

            {/* CỘT PHẢI: THÔNG TIN TÓM TẮT */}
            <div className="space-y-6">
                <Card className="rounded-2xl shadow-lg border-none overflow-hidden sticky top-28">
                    <div className={`${isExpired ? 'bg-gray-500' : 'bg-blue-900'} p-6 text-white text-center`}>
                        <h3 className="font-bold text-lg mb-1">{isExpired ? 'Đã hết hạn' : 'Ứng tuyển ngay'}</h3>
                        <p className="text-blue-100 text-xs opacity-80">{isExpired ? 'Tin này đã đóng tiếp nhận hồ sơ' : 'Đừng bỏ lỡ cơ hội này'}</p>
                    </div>
                    
                    <CardContent className="p-6 bg-white space-y-6">
                        <div className="space-y-4">
                            <InfoRow icon={<Users size={16}/>} label="Số lượng tuyển" value={job.quantity + " người"} />
                            <InfoRow icon={<Clock size={16}/>} label="Hình thức" value="Toàn thời gian" />
                            <InfoRow icon={<Calendar size={16}/>} label="Hạn nộp hồ sơ" value={new Date(job.deadline).toLocaleDateString('vi-VN')} isHighlight />
                        </div>
                        
                        <div className="pt-4 border-t">
                            {isExpired ? (
                                <Button disabled className="w-full bg-gray-300 text-gray-500">Đã hết hạn</Button>
                            ) : (
                                <ClientApplyButton jobTitle={job.title} />
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5"/>
                        <div>
                            <h4 className="font-bold text-blue-800 mb-2 text-sm uppercase">Thông tin liên hệ</h4>
                            {/* <p className="text-sm text-gray-600">Email: <span className="font-semibold text-blue-600">tuyendung@ctv.com.vn</span></p>
                            <p className="text-sm text-gray-600">Hotline: <span className="font-semibold text-blue-600">024 1234 5678</span></p> */}
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}

// --- SUB COMPONENTS (UI) ---
const BadgeInfo = ({ icon, text, label }: any) => (
    <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-xl border border-gray-200 min-w-[140px]">
        <div className="p-2 bg-white rounded-full shadow-sm">{icon}</div>
        <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">{label}</p>
            <p className="text-sm font-bold text-gray-800">{text}</p>
        </div>
    </div>
);

const InfoRow = ({ icon, label, value, isHighlight }: any) => (
    <div className="flex justify-between items-center text-sm border-b border-dashed border-gray-100 pb-3 last:border-0 last:pb-0">
        <div className="flex items-center gap-2 text-gray-500">
            {icon} <span>{label}</span>
        </div>
        <span className={`font-bold ${isHighlight ? 'text-red-500' : 'text-gray-800'}`}>{value}</span>
    </div>
);