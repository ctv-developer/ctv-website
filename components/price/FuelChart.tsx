"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, LineChart as LineIcon, PieChart as PieIcon, BarChart2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { formatPriceDate, getPriceTimestamp } from "@/lib/price-date";

const getDateOnly = (dateVal: string | Date) => {
    return formatPriceDate(dateVal, "/");
};

export default function FuelChart({ prices, activeTab, displayedPrices }: { prices: any[], activeTab: string, displayedPrices: any[] }) {
    const [timeRange, setTimeRange] = useState<'1M' | '3M' | '6M' | '1Y' | 'ALL'>('1M');

    // 1. Dữ liệu Lịch sử cho Biểu đồ Sóng & Cột
    const chartData = useMemo(() => {
        const now = new Date().getTime();
        const limits = { '1M': 30, '3M': 90, '6M': 180, '1Y': 365, 'ALL': Infinity };
        const limitMs = limits[timeRange] * 24 * 60 * 60 * 1000;

        const validPrices = prices.filter(p => {
            if (activeTab !== 'all' && p.category !== activeTab) return false;
            const pTime = getPriceTimestamp(p.updatedAt);
            return (now - pTime) <= limitMs;
        });

        validPrices.sort((a, b) => getPriceTimestamp(a.updatedAt) - getPriceTimestamp(b.updatedAt));

        const groupedData: Record<string, any> = {};
        validPrices.forEach(p => {
            const dateStr = getDateOnly(p.updatedAt);
            if (!groupedData[dateStr]) groupedData[dateStr] = { date: dateStr };
            const shortName = p.name.replace(/Xăng |Dầu /gi, '');
            groupedData[dateStr][shortName] = p.priceArea1;
        });
        return Object.values(groupedData);
    }, [prices, timeRange, activeTab]);

    // 2. Dữ liệu Tỷ trọng hiện tại cho Biểu đồ Tròn (Hình cầu)
    const pieData = useMemo(() => {
        return displayedPrices.map(p => ({
            name: p.name.replace(/Xăng |Dầu /gi, ''),
            value: p.priceArea1
        }));
    }, [displayedPrices]);

    const COLORS = ["#EF4444", "#F59E0B", "#3B82F6", "#10B981", "#8B5CF6", "#6366F1", "#EC4899"];

    if (chartData.length === 0) return null;

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-4 md:mt-6">
                        {/* 📈 BIỂU ĐỒ DẠNG SÓNG */}
            <Card className="xl:col-span-2 border border-gray-200 shadow-sm" id="fuel-chart-line-wrapper">
                <CardHeader className="pb-2 flex flex-row items-center justify-between border-b bg-gray-50/50 rounded-t-xl py-3">
                    <CardTitle className="text-sm font-bold flex items-center gap-2 text-gray-800">
                        <LineIcon className="w-4 h-4 text-blue-600"/> Biểu đồ Dạng Sóng (Xu Hướng Giá V1)
                    </CardTitle>
                    <div className="flex bg-gray-200 p-0.5 rounded-md gap-0.5">
                        {(['1M', '3M', '6M', '1Y', 'ALL'] as const).map(range => (
                            <button key={range} onClick={() => setTimeRange(range)} className={`px-2 py-0.5 text-[11px] font-bold rounded ${timeRange === range ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}>
                                {range === '1M' ? '1T' : range === '3M' ? '3T' : range === '6M' ? '6T' : range === '1Y' ? '1N' : 'Hết'}
                            </button>
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="pt-4">
                    <div style={{ width: '100%', height: 280 }} id="excel-chart-line">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                                <XAxis dataKey="date" tick={{fill: '#6B7280', fontSize: 10}} />
                                <YAxis tick={{fill: '#6B7280', fontSize: 10}} tickFormatter={(val) => `${val.toLocaleString()}`} />
                                <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} đ`]} />
                                <Legend wrapperStyle={{ fontSize: '11px' }} />
                                {Object.keys(chartData[0] || {}).filter(k => k !== 'date').map((productName, index) => (
                                    <Line key={productName} type="monotone" dataKey={productName} stroke={COLORS[index % COLORS.length]} strokeWidth={2.5} dot={{r: 3}} activeDot={{r: 5}} />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* 🔮 BIỂU ĐỒ HÌNH CẦU / TRÒN */}
            <Card className="border border-gray-200 shadow-sm" id="fuel-chart-pie-wrapper">
                <CardHeader className="border-b bg-gray-50/50 py-3 rounded-t-xl">
                    <CardTitle className="text-sm font-bold flex items-center gap-2 text-gray-800">
                        <PieIcon className="w-4 h-4 text-orange-500"/> Tỷ Trọng Giá Kỳ Này (V1)
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 flex justify-center items-center">
                    <div style={{ width: '100%', height: 280 }} id="excel-chart-pie">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="45%" innerRadius={60} outerRadius={85} paddingAngle={3} dataKey="value">
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} đ`]} />
                                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '10px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* 📊 BIỂU ĐỒ CỘT */}
            <Card className="xl:col-span-3 border border-gray-200 shadow-sm" id="fuel-chart-bar-wrapper">
                <CardHeader className="border-b bg-gray-50/50 py-3 rounded-t-xl">
                    <CardTitle className="text-sm font-bold flex items-center gap-2 text-gray-800">
                        <BarChart2 className="w-4 h-4 text-emerald-600"/> Biểu đồ Dạng Cột (So Sánh Trực Quan)
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                    <div style={{ width: '100%', height: 260 }} id="excel-chart-bar">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData.slice(-6)} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                                <XAxis dataKey="date" tick={{fill: '#6B7280', fontSize: 10}} />
                                <YAxis tick={{fill: '#6B7280', fontSize: 10}} tickFormatter={(val) => `${val.toLocaleString()}`} />
                                <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} đ`]} />
                                <Legend wrapperStyle={{ fontSize: '11px' }} />
                                {Object.keys(chartData[0] || {}).filter(k => k !== 'date').map((productName, index) => (
                                    <Bar key={productName} dataKey={productName} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

        </div>
    );
}
