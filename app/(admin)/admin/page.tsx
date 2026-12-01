"use client";

import { useState, useEffect } from "react";
import { Users, Activity, Clock, BarChart3, ArrowUpRight, MousePointer2, FileText } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalMembers: 0,
    activeNow: 0
  });
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { 
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "ngrok-skip-browser-warning": "true" 
        };

        // Gọi đồng thời các API thống kê
        const [statsRes, logsRes] = await Promise.all([
          fetch(`${API_URL}/admin/dashboard/stats`, { headers }),
          fetch(`${API_URL}/admin/dashboard/logs`, { headers })
        ]);

        if (statsRes.ok) setStats(await statsRes.ok ? await statsRes.json() : {});
        if (logsRes.ok) setLogs(await logsRes.json());
      } catch (err) {
        console.error("Lỗi Dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 bg-gray-50/30 min-h-screen">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-sans">Tổng quan hệ thống</h1>
          <p className="text-slate-500 mt-1 font-medium">Dữ liệu thực tế từ Database cập nhật theo thời gian thực.</p>
        </div>
        <div className="text-right text-sm text-slate-400 font-bold uppercase tracking-widest">
            {new Date().toLocaleDateString('vi-VN')}
        </div>
      </div>

      {/* STATS CARDS - DỮ LIỆU THẬT */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Tài khoản" value={stats.totalUsers} icon={<Users />} color="text-blue-600" bg="bg-blue-50" label="Người dùng" />
        <StatCard title="Bài viết" value={stats.totalPosts} icon={<FileText />} color="text-purple-600" bg="bg-purple-50" label="Nội dung" />
        <StatCard title="Hội đồng quản trị" value={stats.totalMembers} icon={<UserCheckIcon />} color="text-orange-600" bg="bg-orange-50" label="Lãnh đạo" />
        <StatCard title="Truy cập Live (Sắp ra mắt)" value={stats.activeNow} icon={<Activity />} color="text-green-600" bg="bg-green-50" label="Online" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* CHART BIỂU ĐỒ TRUY CẬP */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2 font-sans">
            <BarChart3 className="w-5 h-5 text-blue-500" /> Biểu đồ lưu lượng (Sắp ra mắt)
          </h2>
          <div className="h-[350px] w-full">
             {/*  */}
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockVisitData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Area type="monotone" dataKey="visits" stroke="#3b82f6" strokeWidth={3} fillOpacity={0.1} fill="#3b82f6" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* NHẬT KÝ HOẠT ĐỘNG THỰC TẾ */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2 font-sans">
            <Clock className="w-5 h-5 text-orange-500" /> Nhật ký mới nhất (Sắp ra mắt)
          </h2>
          <div className="space-y-6">
            {logs.length > 0 ? logs.map((log: any) => (
              <div key={log.id} className="relative pl-6 border-l-2 border-slate-100 pb-2">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white bg-blue-500 shadow-sm"></div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-800">{log.username} <span className="font-normal text-slate-500">{log.action}</span></span>
                  <span className="text-sm text-blue-600 font-bold">{log.target}</span>
                  <span className="text-[10px] text-slate-400 mt-1 font-bold">{new Date(log.timestamp).toLocaleString('vi-VN')}</span>
                </div>
              </div>
            )) : (
              <p className="text-sm text-slate-400 italic">Chưa có hoạt động nào được ghi lại.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, bg, label }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-50 flex items-center justify-between hover:scale-[1.02] transition-transform">
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-3xl font-extrabold text-slate-900">{value}</h3>
        <p className={`text-xs font-bold mt-2 ${color}`}>{label}</p>
      </div>
      <div className={`p-4 rounded-2xl ${bg} ${color}`}>
        {icon}
      </div>
    </div>
  );
}

function UserCheckIcon() { return <Users className="w-6 h-6" />; }

const mockVisitData = [
    { name: 'T2', visits: 0 }, { name: 'T3', visits: 0 }, { name: 'T4', visits: 0 },
    { name: 'T5', visits: 0}, { name: 'T6', visits: 0 }, { name: 'T7', visits: 0 }, { name: 'CN', visits: 0 }
];