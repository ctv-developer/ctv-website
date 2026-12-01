"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  Save, Trash2, Pencil, Plus, Fuel, Droplet, Download, 
  ChevronUp, ChevronDown, BarChart3, Bot, X, Send, Loader2, SquareTerminal, Paperclip, History, CalendarClock, GitCompareArrows, ListChecks,
  FileDown, FileUp, FileSpreadsheet, CheckSquare
} from "lucide-react";
import { toast } from "sonner";
import { fetchApi } from "@/lib/api";
import * as XLSX from 'xlsx'; 

import FuelChart from "@/components/price/FuelChart";
import FuelStudio from "@/components/price/FuelStudio";
import { getPriceDateTimeKey, getPriceTimestamp, isPriceActive } from "@/lib/price-date";
import { usePriceScheduleClock } from "@/hooks/use-price-schedule-clock";

type Price = {
  id: string; name: string; unit: string; category: 'xang' | 'dau';
  priceArea1: number; changeArea1: number; priceArea2: number; changeArea2: number;
  updatedAt: string; orderIndex?: number;
};

type PriceWithDiff = Price & { calcDiff1: number; calcDiff2: number; diffArea2vs1: number; calcDiffArea2vs1: number };
type Message = { id: number; text: string; sender: 'user' | 'bot'; };

const formatToDatetimeLocal = (dateVal: string | Date) => {
    return getPriceDateTimeKey(dateVal);
};

const displayShortTime = (isoString: string) => {
    const local = formatToDatetimeLocal(isoString);
    if (!local) return "";
    const [datePart, timePart] = local.split('T');
    const [y, m, d] = datePart.split('-');
    return `${timePart} - ${d}/${m}/${y}`;
};

const Custom24hTimePicker = ({ value, onChange, className = "h-9 w-[100px]" }: { value: string, onChange: (time: string) => void, className?: string }) => {
    const [hour, minute] = (value || "00:00").split(':');
    return (
        <div className={`flex items-center border border-gray-200 rounded-md bg-white px-1 focus-within:ring-2 focus-within:ring-blue-200 shrink-0 shadow-sm transition-all ${className}`}>
            <select value={hour} onChange={(e) => onChange(`${e.target.value}:${minute}`)} className="bg-transparent outline-none font-mono text-[inherit] w-full text-center cursor-pointer appearance-none text-gray-700 hover:bg-gray-50 rounded">
                {Array.from({length: 24}, (_, i) => i.toString().padStart(2, '0')).map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            <span className="text-gray-400 font-bold pb-0.5">:</span>
            <select value={minute} onChange={(e) => onChange(`${hour}:${e.target.value}`)} className="bg-transparent outline-none font-mono text-[inherit] w-full text-center cursor-pointer appearance-none text-gray-700 hover:bg-gray-50 rounded">
                {Array.from({length: 60}, (_, i) => i.toString().padStart(2, '0')).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
        </div>
    );
};

export default function AdminFuelPage() {
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const currentTime = usePriceScheduleClock(prices.map((price) => price.updatedAt));
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
  
  const [selectedCycle, setSelectedCycle] = useState<string>('latest');
  const [showChart, setShowChart] = useState(false); 
  const [activeTab, setActiveTab] = useState<'all' | 'xang' | 'dau'>('all');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [autoPrefixAdd, setAutoPrefixAdd] = useState(true); 
  const [newFuel, setNewFuel] = useState<{name: string; unit: string; category: 'xang' | 'dau'; priceArea1: number; priceArea2: number; customDate: string}>({ 
      name: "", unit: "Đồng/lít", category: "xang", priceArea1: 0, priceArea2: 0, customDate: formatToDatetimeLocal(new Date()) 
  });

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [autoPrefixEdit, setAutoPrefixEdit] = useState(true); 
  const [editingItem, setEditingItem] = useState<Price & { customDate?: string } | null>(null);
  const [editMode, setEditMode] = useState<'update' | 'insert'>('update');

  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkDate, setBulkDate] = useState<string>(formatToDatetimeLocal(new Date()).split('T')[0]);
  const [bulkTime, setBulkTime] = useState<string>("15:00"); 
  const [bulkInputs, setBulkInputs] = useState<Record<string, { p1: number, p2: number, category: 'xang'|'dau', unit: string, orderIndex?: number }>>({});
  const [isSavingBulk, setIsSavingBulk] = useState(false);

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareDate1, setCompareDate1] = useState<string>('latest');
  const [compareDate2, setCompareDate2] = useState<string>('latest');
  const [compareResults, setCompareResults] = useState<any[]>([]);
  
  // 👉 THÊM STATE CHO MODAL XUẤT EXCEL
  const [isExportOptionsOpen, setIsExportOptionsOpen] = useState(false);
  const [exportType, setExportType] = useState<'current' | 'multiple'>('current');
  const [selectedExportDates, setSelectedExportDates] = useState<string[]>([]);

  const [isAdminChatOpen, setIsAdminChatOpen] = useState(false);
  const [adminMessages, setAdminMessages] = useState<Message[]>([{ id: 1, text: "Chào sếp! Cần em cập nhật giá xăng dầu nào hôm nay ạ?", sender: 'bot' }]);
  const [adminInput, setAdminInput] = useState("");
  const [isAdminTyping, setIsAdminTyping] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [adminMessages]);

  const fetchPrices = async () => {
    setLoading(true);
    try {
      const res = await fetchApi(`/public/prices`);
      if (res.ok) setPrices(await res.json());
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPrices(); }, []);

  const cycles = Array.from(new Set(prices.map(p => formatToDatetimeLocal(p.updatedAt))))
                      .filter(Boolean)
                      .sort((a, b) => b.localeCompare(a));

  // 👉 TÁCH LOGIC TÍNH TOÁN RA HÀM RIÊNG ĐỂ TÁI SỬ DỤNG CHO EXCEL
  const getPricesForSpecificDate = (targetDate: string): PriceWithDiff[] => {
    const result: PriceWithDiff[] = [];
    const grouped = new Map<string, Price[]>();

    prices.forEach(p => {
        const key = p.name.trim().toUpperCase();
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key)!.push(p);
    });

    grouped.forEach((history) => {
        history.sort((a, b) => getPriceTimestamp(b.updatedAt) - getPriceTimestamp(a.updatedAt));
        let current: Price | undefined;
        let previous: Price | undefined;

        if (targetDate === 'latest') {
            const activeHistory = history.filter((price) => isPriceActive(price.updatedAt, currentTime));
            current = activeHistory[0];
            previous = activeHistory.length > 1 ? activeHistory[1] : undefined;
        } else {
            current = history.find(p => formatToDatetimeLocal(p.updatedAt) === targetDate);
            if (current) {
                const targetTimestamp = getPriceTimestamp(current.updatedAt);
                previous = history.find(p => getPriceTimestamp(p.updatedAt) < targetTimestamp);
            }
        }

        if (current) {
            const calcDiff1 = previous ? (current.priceArea1 - previous.priceArea1) : 0;
            const calcDiff2 = previous ? (current.priceArea2 - previous.priceArea2) : 0;
            const diffArea2vs1 = current.priceArea2 - current.priceArea1;
            const calcDiffArea2vs1 = previous ? (diffArea2vs1 - (previous.priceArea2 - previous.priceArea1)) : 0;
            result.push({ ...current, calcDiff1, calcDiff2, diffArea2vs1, calcDiffArea2vs1 });
        }
    });

    return result.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  };

  const displayedPrices = useMemo(() => getPricesForSpecificDate(selectedCycle), [prices, selectedCycle, currentTime]);

  const handleExecuteExport = async () => {
    const toastId = toast.loading("Đang xử lý và dựng file Excel...");

    try {
      const ExcelJS = (await import('exceljs')).default;
      const { toPng } = await import('html-to-image');
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Báo Cáo Giá Xăng Dầu');
      if (exportType === 'current') {
          if (!showChart) {
              toast.dismiss(toastId);
              toast.error("Vui lòng BẬT 'Biểu đồ' trên màn hình trước khi xuất để hệ thống có phôi ảnh!");
              return;
          }

          worksheet.mergeCells('A1:F1');
          const titleCell = worksheet.getCell('A1');
          titleCell.value = `BẢNG THỐNG KÊ GIÁ XĂNG DẦU & BIỂU ĐỒ (${selectedCycle === 'latest' ? 'KỲ MỚI NHẤT' : displayShortTime(selectedCycle)})`;
          titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
          titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } }; 
          titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
          worksheet.getRow(1).height = 40;

          worksheet.getRow(3).values = ["STT", "Tên Nhiên Liệu", "Loại", "Đơn Vị", "Giá Vùng 1 (đ)", "Giá Vùng 2 (đ)"];
          worksheet.getRow(3).font = { bold: true, name: 'Arial' };
          worksheet.getRow(3).eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
            cell.border = { top: { style: 'thin' }, bottom: { style: 'medium' }, left: { style: 'thin' }, right: { style: 'thin' } };
          });

          worksheet.columns = [
            { key: 'stt', width: 6 }, { key: 'name', width: 26 }, { key: 'category', width: 12 },
            { key: 'unit', width: 14 }, { key: 'p1', width: 18 }, { key: 'p2', width: 18 }
          ];

          const filteredPricesExport = displayedPrices.filter(item => activeTab === 'all' ? true : (item.category || 'xang') === activeTab);
          
          filteredPricesExport.forEach((p, idx) => {
            const row = worksheet.addRow({
              stt: idx + 1, name: p.name, category: p.category === 'xang' ? 'Xăng' : 'Dầu',
              unit: p.unit, p1: p.priceArea1, p2: p.priceArea2
            });
            row.getCell('stt').alignment = { horizontal: 'center' };
            row.getCell('p1').numFmt = '#,##0'; row.getCell('p2').numFmt = '#,##0';
            row.eachCell((cell) => { cell.font = { name: 'Arial', size: 11 }; cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } }; });
          });

          // Chụp ảnh biểu đồ
          const captureOptions = { pixelRatio: 2, backgroundColor: '#ffffff' };
          const lineChartNode = document.getElementById('excel-chart-line');
          if (lineChartNode) {
            const lineBlob = await toPng(lineChartNode, captureOptions);
            worksheet.addImage(workbook.addImage({ base64: lineBlob, extension: 'png' }), { tl: { col: 7, row: 1 }, ext: { width: 480, height: 260 } });
          }
          const pieChartNode = document.getElementById('excel-chart-pie');
          if (pieChartNode) {
            const pieBlob = await toPng(pieChartNode, captureOptions);
            worksheet.addImage(workbook.addImage({ base64: pieBlob, extension: 'png' }), { tl: { col: 15, row: 1 }, ext: { width: 320, height: 260 } });
          }
          const barChartNode = document.getElementById('excel-chart-bar');
          if (barChartNode) {
            const barBlob = await toPng(barChartNode, captureOptions);
            worksheet.addImage(workbook.addImage({ base64: barBlob, extension: 'png' }), { tl: { col: 7, row: 15 }, ext: { width: 810, height: 240 } });
          }
      } 
      // Tùy chọn 2: Xuất nhiều kỳ thành nhiều bảng nối tiếp nhau (Không biểu đồ)
      else {
          if (selectedExportDates.length === 0) {
              toast.dismiss(toastId);
              toast.error("Vui lòng chọn ít nhất 1 ngày để xuất dữ liệu!");
              return;
          }

          let currentRow = 1;
          const sortedDates = [...selectedExportDates].sort((a, b) => b.localeCompare(a)); // Xếp ngày mới nhất lên trên đầu

          for (const dateStr of sortedDates) {
              const dateData = getPricesForSpecificDate(dateStr);
              const filteredData = dateData.filter(item => activeTab === 'all' ? true : (item.category || 'xang') === activeTab);
              if (filteredData.length === 0) continue;
              worksheet.mergeCells(`A${currentRow}:F${currentRow}`);
              const titleCell = worksheet.getCell(`A${currentRow}`);
              titleCell.value = `BẢNG GIÁ KỲ: ${displayShortTime(dateStr)}`;
              titleCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
              titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } }; 
              titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
              worksheet.getRow(currentRow).height = 30;

              currentRow += 2;
              const headerRow = worksheet.getRow(currentRow);
              headerRow.values = ["STT", "Tên Nhiên Liệu", "Loại", "Đơn Vị", "Giá Vùng 1 (đ)", "Giá Vùng 2 (đ)"];
              headerRow.font = { bold: true, name: 'Arial' };
              headerRow.eachCell((cell) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
                cell.border = { top: { style: 'thin' }, bottom: { style: 'medium' }, left: { style: 'thin' }, right: { style: 'thin' } };
              });

              currentRow += 1;

              // Data của Bảng
              filteredData.forEach((p, idx) => {
                const row = worksheet.getRow(currentRow);
                row.values = [ idx + 1, p.name, p.category === 'xang' ? 'Xăng' : 'Dầu', p.unit, p.priceArea1, p.priceArea2 ];
                row.getCell(1).alignment = { horizontal: 'center' };
                row.getCell(5).numFmt = '#,##0'; row.getCell(6).numFmt = '#,##0';
                row.eachCell((cell) => { cell.font = { name: 'Arial', size: 11 }; cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } }; });
                currentRow += 1;
              });

              currentRow += 3; 
          }

          worksheet.columns = [
            { key: 'stt', width: 6 }, { key: 'name', width: 26 }, { key: 'category', width: 12 },
            { key: 'unit', width: 14 }, { key: 'p1', width: 18 }, { key: 'p2', width: 18 }
          ];
      }

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `BaoCao_GiaXangDau_${exportType === 'current' ? 'BieuDo' : 'NhieuKy'}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();

      toast.dismiss(toastId);
      toast.success("Xuất file Excel thành công rực rỡ!");
      setIsExportOptionsOpen(false);

    } catch (error) {
      console.error(error);
      toast.dismiss(toastId);
      toast.error("Có lỗi xảy ra khi xuất Excel!");
    }
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        const importedInputs: Record<string, any> = {};
        
        displayedPrices.forEach(item => { 
            importedInputs[item.name] = { p1: item.priceArea1, p2: item.priceArea2, category: item.category, unit: item.unit, orderIndex: item.orderIndex }; 
        });

        let importedCount = 0;
        jsonData.forEach((row: any) => {
            const name = row["Mặt Hàng"] || row["Tên Nhiên Liệu"] || row["Name"];
            if (!name) return;
            const p1 = Number(row["Giá Vùng 1"] || row["Vùng 1"] || row["Price 1"]) || 0;
            const p2 = Number(row["Giá Vùng 2"] || row["Vùng 2"] || row["Price 2"]) || 0;

            if (importedInputs[name]) {
                importedInputs[name].p1 = p1 || importedInputs[name].p1;
                importedInputs[name].p2 = p2 || importedInputs[name].p2;
                importedCount++;
            } else {
                importedInputs[name] = { p1, p2, category: (row["Loại"] === 'Dầu' || row["Loại"] === 'dau') ? 'dau' : 'xang', unit: row["Đơn Vị"] || 'Đồng/lít', orderIndex: Object.keys(importedInputs).length };
                importedCount++;
            }
        });

        if (importedCount === 0) return toast.error("File Excel không hợp lệ hoặc thiếu cột!");
        setBulkInputs(importedInputs); setBulkDate(formatToDatetimeLocal(new Date()).split('T')[0]); setBulkTime("15:00"); setIsBulkOpen(true);
        toast.success(`Đã đọc ${importedCount} mặt hàng từ Excel.`);
      } catch (error) { toast.error("Lỗi khi đọc file Excel!"); }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const handleCreate = async () => {
      if (!newFuel.name) return toast.error("Vui lòng nhập Tên nhiên liệu");
      const finalName = autoPrefixAdd && !newFuel.name.toLowerCase().startsWith(newFuel.category === 'dau' ? 'dầu' : 'xăng') ? `${newFuel.category === 'dau' ? 'Dầu' : 'Xăng'} ${newFuel.name.trim()}` : newFuel.name.trim();
      const payload = { ...newFuel, name: finalName, orderIndex: displayedPrices.length, updatedAt: `${newFuel.customDate}:00` };
      try {
        const res = await fetchApi(`/admin/prices`, { method: "POST", body: JSON.stringify(payload) });
        if (res.ok) {
          toast.success("Thêm mới thành công!"); setIsAddOpen(false); fetchPrices();
          setNewFuel({ name: "", unit: "Đồng/lít", category: "xang", priceArea1: 0, priceArea2: 0, customDate: formatToDatetimeLocal(new Date()) }); 
        } else toast.error("Lỗi tạo mới");
      } catch (e) { toast.error("Lỗi kết nối"); }
  };

  const handleEditSubmit = async (mode: 'update' | 'insert') => {
      if (!editingItem || !editingItem.name) return toast.error("Tên không được để trống");
      const finalName = autoPrefixEdit && !editingItem.name.toLowerCase().startsWith(editingItem.category === 'dau' ? 'dầu' : 'xăng') ? `${editingItem.category === 'dau' ? 'Dầu' : 'Xăng'} ${editingItem.name.trim()}` : editingItem.name.trim();
      const payload = { name: finalName, unit: editingItem.unit, category: editingItem.category, priceArea1: editingItem.priceArea1, priceArea2: editingItem.priceArea2, updatedAt: `${editingItem.customDate}:00` };
      try {
        const res = await fetchApi(mode === 'update' ? `/admin/prices/${editingItem.id}` : `/admin/prices`, { method: mode === 'update' ? "PUT" : "POST", body: JSON.stringify(payload) });
        if (res.ok) { toast.success(mode === 'update' ? "Đã ghi đè!" : "Đã tạo mốc lịch sử mới!"); fetchPrices(); setIsEditOpen(false); setEditingItem(null); } else throw new Error();
      } catch (e) { toast.error("Lỗi xử lý hệ thống"); }
  };

  const openBulkEditDialog = () => {
      const defaultInputs: Record<string, any> = {};
      displayedPrices.forEach(item => { defaultInputs[item.name] = { p1: item.priceArea1, p2: item.priceArea2, category: item.category, unit: item.unit, orderIndex: item.orderIndex }; });
      setBulkInputs(defaultInputs); setBulkDate(formatToDatetimeLocal(new Date()).split('T')[0]); setBulkTime("15:00"); setIsBulkOpen(true);
  };

  const handleSaveBulk = async () => {
      setIsSavingBulk(true);
      try {
          const existingPricesForDate = prices.filter(p => formatToDatetimeLocal(p.updatedAt) === `${bulkDate}T${bulkTime}`);
          const promises = Object.entries(bulkInputs).map(async ([name, data]) => {
              const existingRecord = existingPricesForDate.find(p => p.name === name);
              const payload = { name, unit: data.unit, category: data.category, priceArea1: data.p1, priceArea2: data.p2, orderIndex: data.orderIndex, updatedAt: `${bulkDate}T${bulkTime}:00` };
              return fetchApi(existingRecord ? `/admin/prices/${existingRecord.id}` : `/admin/prices`, { method: existingRecord ? "PUT" : "POST", body: JSON.stringify(payload) });
          });
          await Promise.all(promises);
          toast.success(`Đã lưu cho kỳ ${bulkTime} - ${bulkDate.split('-').reverse().join('/')}!`); setIsBulkOpen(false); fetchPrices(); 
      } catch (error) { toast.error("Có lỗi xảy ra khi lưu hàng loạt."); } finally { setIsSavingBulk(false); }
  };

  const handleDelete = async (id: string) => {
      if (!confirm("Hành động này sẽ xóa dữ liệu. Bạn có chắc không?")) return;
      try { const res = await fetchApi(`/admin/prices/${id}`, { method: "DELETE" }); if (res.ok) { toast.success("Đã xóa!"); fetchPrices(); } else toast.error("Lỗi xóa"); } catch (e) { toast.error("Lỗi kết nối"); }
  };

  const moveItem = async (index: number, direction: 'up' | 'down') => {
      if (activeTab !== 'all') return toast.error("Vui lòng chọn tab 'Tất cả' để sắp xếp!");
      const newPrices = [...displayedPrices];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newPrices[index], newPrices[targetIndex]] = [newPrices[targetIndex], newPrices[index]];
      try {
          const res = await fetchApi(`/admin/prices/reorder`, { method: "PUT", body: JSON.stringify(newPrices.map(p => p.id)) });
          if(res.ok) fetchPrices(); else toast.error("Lỗi máy chủ!");
      } catch (e) { toast.error("Lỗi khi lưu vị trí!"); }
  };

  const filteredPrices = displayedPrices.filter(item => activeTab === 'all' ? true : (item.category || 'xang') === activeTab);

  if (loading && prices.length === 0) return <div className="p-10 text-center font-bold text-gray-500 animate-pulse">Đang tải dữ liệu...</div>;

  return (
    <div className="w-full mx-auto p-2 md:p-6 space-y-4 bg-slate-50 min-h-screen font-sans">
      
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div><h1 className="text-xl md:text-2xl font-black text-gray-900 flex items-center gap-2"><Fuel className="w-6 h-6 text-blue-600" /> Quản lý Giá Xăng Dầu</h1></div>
        
        <div className="flex flex-wrap gap-2 w-full lg:w-auto items-center">
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200 shadow-inner w-full md:w-auto shrink-0">
             <CalendarClock className="w-4 h-4 text-slate-500 ml-2" />
             <select
                value={selectedCycle} onChange={(e) => setSelectedCycle(e.target.value)}
                className="text-sm font-bold bg-white text-blue-700 border-none rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-[180px] shadow-sm cursor-pointer"
             >
                <option value="latest">⚡ Mới nhất hiện tại</option>
                {cycles.map(c => { const [d, t] = c.split('T'); return <option key={c} value={c}>🕒 {t} - {d.split('-').reverse().join('/')}</option> })}
             </select>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
              <input type="file" accept=".xlsx, .xls, .csv" ref={excelInputRef} onChange={handleImportExcel} className="hidden" />
              <Button onClick={() => excelInputRef.current?.click()} variant="outline" className="flex-1 md:flex-none text-xs sm:text-sm px-3 border-green-200 text-green-700 hover:bg-green-50"><FileUp className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">Nhập Excel</span></Button>
              {/* 👉 ĐỔI NÚT XUẤT EXCEL THÀNH MỞ MODAL */}
              <Button onClick={() => setIsExportOptionsOpen(true)} variant="outline" className="flex-1 md:flex-none text-xs sm:text-sm px-3 border-emerald-200 text-emerald-700 hover:bg-emerald-50"><FileSpreadsheet className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">Xuất Excel</span></Button>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
              <Button onClick={() => setIsAddOpen(true)} className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white shadow-md text-xs sm:text-sm px-3"><Plus className="w-4 h-4 mr-1" /> Thêm Mới</Button>
              <Button onClick={openBulkEditDialog} variant="outline" className="flex-1 md:flex-none text-xs sm:text-sm px-3 border-blue-200 text-blue-700 hover:bg-blue-50"><ListChecks className="w-4 h-4 mr-1" /> Sửa Hàng Loạt</Button>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
              <Button onClick={() => setShowChart(!showChart)} variant={showChart ? "default" : "outline"} className={`flex-1 md:flex-none text-xs sm:text-sm px-3 ${showChart ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}><BarChart3 className="w-4 h-4 sm:mr-1"/> <span className="hidden sm:inline">Biểu đồ</span></Button>
              <Button onClick={() => setIsExportOpen(true)} variant="outline" className="flex-1 md:flex-none text-xs sm:text-sm px-3 text-emerald-700 border-emerald-200 hover:bg-emerald-50"><Download className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">Studio Ảnh</span></Button>
          </div>
        </div>
      </div>

      {showChart && <FuelChart prices={prices} activeTab={activeTab} displayedPrices={displayedPrices} />}

      <div className="flex gap-1 md:gap-2 border-b border-gray-300 overflow-x-auto whitespace-nowrap hide-scrollbar mt-4">
          <button onClick={() => setActiveTab('all')} className={`px-4 py-2.5 font-bold text-sm flex items-center gap-2 border-b-[3px] transition-colors ${activeTab === 'all' ? 'border-blue-600 text-blue-700 bg-blue-50/50 rounded-t-lg' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Tất cả ({displayedPrices.length})</button>
          <button onClick={() => setActiveTab('xang')} className={`px-4 py-2.5 font-bold text-sm flex items-center gap-2 border-b-[3px] transition-colors ${activeTab === 'xang' ? 'border-red-600 text-red-700 bg-red-50/50 rounded-t-lg' : 'border-transparent text-gray-500 hover:text-gray-700'}`}><Fuel className="w-4 h-4"/> Xăng</button>
          <button onClick={() => setActiveTab('dau')} className={`px-4 py-2.5 font-bold text-sm flex items-center gap-2 border-b-[3px] transition-colors ${activeTab === 'dau' ? 'border-gray-800 text-gray-900 bg-gray-100/50 rounded-t-lg' : 'border-transparent text-gray-500 hover:text-gray-700'}`}><Droplet className="w-4 h-4"/> Dầu</button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mt-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold text-[11px] md:text-sm uppercase tracking-wider">
                <th className="p-3 md:p-4 w-12 text-center">Xếp</th>
                <th className="p-3 md:p-4 min-w-[180px]">Nhiên Liệu & Cập Nhật</th>
                <th className="p-3 md:p-4 bg-blue-50/50 w-32 md:w-48 text-right">Vùng 1</th>
                <th className="p-3 md:p-4 bg-orange-50/50 w-32 md:w-48 text-right">Vùng 2</th>
                <th className="p-3 md:p-4 w-24 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13px] md:text-sm">
              {filteredPrices.length === 0 ? ( <tr><td colSpan={5} className="p-8 text-center text-slate-400 italic">Không có dữ liệu cho chu kỳ này.</td></tr> ) : filteredPrices.map((item, index) => (
                  <tr key={item.id} className="transition-colors hover:bg-slate-50 group">
                    <td className="p-2 text-center">
                       <div className="flex flex-col items-center">
                           <button onClick={() => moveItem(index, 'up')} disabled={index === 0} className="text-gray-300 hover:text-blue-600 disabled:opacity-0"><ChevronUp className="w-5 h-5"/></button>
                           <button onClick={() => moveItem(index, 'down')} disabled={index === filteredPrices.length - 1} className="text-gray-300 hover:text-blue-600 disabled:opacity-0"><ChevronDown className="w-5 h-5"/></button>
                       </div>
                    </td>
                    <td className="p-3 font-bold text-gray-900"><span className="text-sm md:text-base">{item.name}</span><div className="text-[11px] text-blue-600 font-medium mt-0.5 flex items-center gap-1"><CalendarClock className="w-3 h-3"/> {displayShortTime(item.updatedAt)}</div></td>
                    <td className="p-3 align-middle text-right bg-blue-50/20"><div className="font-mono font-bold text-[15px] md:text-[17px] text-blue-800">{(item.priceArea1 || 0).toLocaleString()} ₫</div>{item.calcDiff1 !== 0 && (<div className={`text-[11px] font-bold font-mono ${item.calcDiff1 > 0 ? 'text-red-500' : 'text-emerald-500'}`}>{item.calcDiff1 > 0 ? '▲ +' : '▼ '}{item.calcDiff1.toLocaleString()}</div>)}</td>
                    <td className="p-3 align-middle text-right bg-orange-50/20"><div className="font-mono font-bold text-[15px] md:text-[17px] text-orange-800">{(item.priceArea2 || 0).toLocaleString()} ₫</div>{item.calcDiff2 !== 0 && (<div className={`text-[11px] font-bold font-mono ${item.calcDiff2 > 0 ? 'text-red-500' : 'text-emerald-500'}`}>{item.calcDiff2 > 0 ? '▲ +' : '▼ '}{item.calcDiff2.toLocaleString()}</div>)}</td>
                    <td className="p-3 text-right align-middle"><div className="flex justify-end gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity"><Button variant="ghost" size="icon" onClick={() => { setEditingItem({ ...item, customDate: formatToDatetimeLocal(item.updatedAt) }); setEditMode('update'); setIsEditOpen(true); }} className="text-blue-600 hover:bg-blue-100 w-8 h-8"><Pencil className="w-4 h-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-red-600 hover:bg-red-100 w-8 h-8"><Trash2 className="w-4 h-4" /></Button></div></td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 👉 MODAL TÙY CHỌN XUẤT EXCEL */}
      <Dialog open={isExportOptionsOpen} onOpenChange={setIsExportOptionsOpen}>
        <DialogContent className="w-[95vw] md:w-[600px]">
          <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-emerald-700"><FileSpreadsheet className="w-5 h-5"/> Tùy chọn Xuất Báo Cáo Excel</DialogTitle>
              <DialogDescription className="hidden">Options</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
              <label className={`flex flex-col gap-1 p-4 border rounded-xl cursor-pointer transition-all ${exportType === 'current' ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-100' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <div className="flex items-center gap-2">
                      <input type="radio" checked={exportType === 'current'} onChange={() => setExportType('current')} className="w-4 h-4 accent-blue-600" />
                      <span className="font-bold text-slate-800">1. Xuất kỳ đang chọn (Kèm 3 Biểu đồ)</span>
                  </div>
                  <span className="text-xs text-slate-500 ml-6">Chỉ xuất dữ liệu của kỳ đang hiển thị trên màn hình. Nếu bạn đang BẬT xem biểu đồ, hệ thống sẽ tự động chụp ảnh 3 biểu đồ nhúng thẳng vào file Excel.</span>
              </label>

              <label className={`flex flex-col gap-1 p-4 border rounded-xl cursor-pointer transition-all ${exportType === 'multiple' ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-100' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <div className="flex items-center gap-2">
                      <input type="radio" checked={exportType === 'multiple'} onChange={() => setExportType('multiple')} className="w-4 h-4 accent-emerald-600" />
                      <span className="font-bold text-slate-800">2. Xuất theo nhiều kỳ (Tạo nhiều bảng)</span>
                  </div>
                  <span className="text-xs text-slate-500 ml-6 mb-2">Hệ thống sẽ lấy dữ liệu của tất cả các ngày được chọn và xếp thành nhiều bảng dọc xuống dưới trên cùng 1 Sheet (Không kèm biểu đồ).</span>
                  
                  {exportType === 'multiple' && (
                      <div className="ml-6 border border-emerald-200 bg-white rounded-lg p-3 max-h-[200px] overflow-y-auto">
                          <div className="flex justify-between items-center border-b pb-2 mb-2">
                              <span className="text-xs font-bold text-slate-700">Chọn các ngày cần xuất:</span>
                              <button onClick={() => setSelectedExportDates(selectedExportDates.length === cycles.length ? [] : [...cycles])} className="text-xs text-blue-600 hover:underline font-bold">
                                  {selectedExportDates.length === cycles.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                              </button>
                          </div>
                          <div className="flex flex-col gap-2">
                              {cycles.map(c => {
                                  const isChecked = selectedExportDates.includes(c);
                                  return (
                                      <label key={c} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                          <input type="checkbox" checked={isChecked} onChange={() => {
                                              if (isChecked) setSelectedExportDates(prev => prev.filter(d => d !== c));
                                              else setSelectedExportDates(prev => [...prev, c]);
                                          }} className="w-3.5 h-3.5 accent-emerald-600 rounded" />
                                          <span className="text-sm text-slate-700">{displayShortTime(c)}</span>
                                      </label>
                                  )
                              })}
                          </div>
                      </div>
                  )}
              </label>
          </div>
          <DialogFooter>
              <Button onClick={() => setIsExportOptionsOpen(false)} variant="outline">Hủy</Button>
              <Button onClick={handleExecuteExport} className="bg-emerald-600 hover:bg-emerald-700 text-white"><Download className="w-4 h-4 mr-2"/> Tiến hành Xuất File</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="w-[95vw] md:w-[500px]" aria-describedby={undefined}>
          <DialogHeader><DialogTitle>Thêm nhiên liệu mới</DialogTitle><DialogDescription className="hidden">Thêm</DialogDescription></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-4 items-center gap-3"><Label className="text-right text-sm">Loại</Label><select className="col-span-3 h-10 rounded-md border border-input px-3" value={newFuel.category} onChange={(e) => setNewFuel({...newFuel, category: e.target.value as 'xang'|'dau'})}><option value="xang">Xăng</option><option value="dau">Dầu</option></select></div>
            <div className="grid grid-cols-4 items-center gap-3"><Label className="text-right text-sm">Tên hiển thị</Label><div className="col-span-3"><Input placeholder="vd: RON 95-III" value={newFuel.name} onChange={e => setNewFuel({...newFuel, name: e.target.value})} /><label className="flex items-center gap-2 text-xs text-gray-600 mt-2"><input type="checkbox" checked={autoPrefixAdd} onChange={(e) => setAutoPrefixAdd(e.target.checked)} className="rounded" /> Tự động thêm tiền tố</label></div></div>
            <div className="grid grid-cols-4 items-center gap-3"><Label className="text-right text-sm text-blue-600 font-bold">Ngày giờ áp dụng</Label><div className="col-span-3 flex gap-2"><Input type="date" className="font-mono border-blue-200" value={newFuel.customDate.split('T')[0]} onChange={e => setNewFuel({...newFuel, customDate: `${e.target.value}T${newFuel.customDate.split('T')[1] || "00:00"}`})} /><Custom24hTimePicker value={newFuel.customDate.split('T')[1] || "00:00"} onChange={time => setNewFuel({...newFuel, customDate: `${newFuel.customDate.split('T')[0] || formatToDatetimeLocal(new Date()).split('T')[0]}T${time}`})} className="border-blue-200" /></div></div>
            <div className="grid grid-cols-4 items-center gap-3"><Label className="text-right text-sm font-bold">Giá Vùng 1</Label><Input type="number" className="col-span-3 font-mono" value={newFuel.priceArea1 || ''} onChange={e => setNewFuel({...newFuel, priceArea1: Number(e.target.value)})} /></div>
            <div className="grid grid-cols-4 items-center gap-3"><Label className="text-right text-sm font-bold">Giá Vùng 2</Label><Input type="number" className="col-span-3 font-mono" value={newFuel.priceArea2 || ''} onChange={e => setNewFuel({...newFuel, priceArea2: Number(e.target.value)})} /></div>
          </div>
          <DialogFooter><Button onClick={handleCreate} className="bg-blue-600 w-full">Lưu Mặt Hàng Mới</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="w-[96vw] sm:max-w-2xl max-h-[92vh] overflow-y-auto p-5 sm:p-6" aria-describedby={undefined}>
            <DialogHeader><DialogTitle>Điều chỉnh Giá Xăng Dầu</DialogTitle><DialogDescription className="hidden">Sửa</DialogDescription></DialogHeader>
            {editingItem && (
                <div className="grid gap-5 py-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label className="text-sm font-semibold">Loại nhiên liệu</Label><select className="w-full h-12 rounded-lg border border-input px-4 bg-white text-base" value={editingItem.category || 'xang'} onChange={(e) => setEditingItem({...editingItem, category: e.target.value as 'xang'|'dau'})}><option value="xang">Xăng</option><option value="dau">Dầu</option></select></div>
                    <div className="space-y-2"><Label className="text-sm font-semibold">Tên hiển thị</Label><Input className="h-12 text-base" value={editingItem.name} onChange={e => setEditingItem({...editingItem, name: e.target.value})} /></div>
                  </div>
                  <div className="space-y-2 rounded-xl border border-blue-100 bg-blue-50/50 p-4"><Label className="text-sm text-blue-700 font-bold">Ngày giờ áp dụng</Label><div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-3"><Input type="date" className="h-12 font-mono text-base border-blue-200 bg-white" value={(editingItem.customDate || "").split('T')[0]} onChange={e => setEditingItem({...editingItem, customDate: `${e.target.value}T${(editingItem.customDate || "00:00").split('T')[1] || "00:00"}`})} /><Custom24hTimePicker value={(editingItem.customDate || "T00:00").split('T')[1] || "00:00"} onChange={time => setEditingItem({...editingItem, customDate: `${(editingItem.customDate || "").split('T')[0]}T${time}`})} className="h-12 border-blue-200 bg-white text-base" /></div></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2 rounded-xl border-2 border-blue-100 bg-blue-50/30 p-4"><Label className="text-sm font-bold text-blue-800">Giá Vùng 1</Label><Input type="number" inputMode="numeric" className="h-14 font-mono text-xl font-bold text-right border-blue-300 bg-white" value={editingItem.priceArea1} onChange={e => setEditingItem({...editingItem, priceArea1: Number(e.target.value)})} /></div>
                    <div className="space-y-2 rounded-xl border-2 border-orange-100 bg-orange-50/30 p-4"><Label className="text-sm font-bold text-orange-800">Giá Vùng 2</Label><Input type="number" inputMode="numeric" className="h-14 font-mono text-xl font-bold text-right border-orange-300 bg-white" value={editingItem.priceArea2} onChange={e => setEditingItem({...editingItem, priceArea2: Number(e.target.value)})} /></div>
                  </div>
                  <div className="mt-1 p-4 border border-blue-200 bg-blue-50/30 rounded-xl">
                      <Label className="font-bold text-sm mb-3 block">Chế độ lưu:</Label>
                      <div className="flex flex-col gap-2">
                          <label className="flex items-center gap-2 cursor-pointer"><input type="radio" checked={editMode === 'update'} onChange={() => setEditMode('update')} className="w-4 h-4 accent-orange-500" /><span className="text-sm">Sửa trực tiếp bản ghi cũ (Ghi đè)</span></label>
                          <label className="flex items-center gap-2 cursor-pointer"><input type="radio" checked={editMode === 'insert'} onChange={() => setEditMode('insert')} className="w-4 h-4 accent-blue-600" /><span className="text-sm font-bold text-blue-700">Tạo mốc lịch sử mới (Khuyên dùng)</span></label>
                      </div>
                  </div>
                </div>
            )}
            <DialogFooter><Button onClick={() => handleEditSubmit(editMode)} className={`w-full h-12 text-base font-bold ${editMode === 'update' ? 'bg-orange-500' : 'bg-blue-600'}`}>{editMode === 'update' ? 'Cập nhật lại giá' : 'Tạo thêm Lịch sử'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isBulkOpen} onOpenChange={setIsBulkOpen}>
          <DialogContent className="w-[97vw] sm:max-w-5xl max-h-[92vh] overflow-y-auto" aria-describedby={undefined}>
              <DialogHeader><DialogTitle className="flex items-center gap-2"><ListChecks className="text-blue-600"/> Điều chỉnh hàng loạt</DialogTitle><DialogDescription className="hidden">Bulk</DialogDescription></DialogHeader>
              <div className="bg-slate-50 p-3 border border-slate-200 rounded-lg flex items-center gap-3 mb-2">
                  <Label className="font-bold">Áp dụng vào lúc:</Label>
                  <Input type="date" className="font-bold border-blue-300 w-36" value={bulkDate} onChange={(e) => setBulkDate(e.target.value)} />
                  <Custom24hTimePicker value={bulkTime} onChange={(newTime) => setBulkTime(newTime)} className="border-blue-300 font-bold" />
              </div>
              <div className="border border-gray-200 rounded-lg overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                      <thead className="bg-gray-100"><tr><th className="p-3 font-bold text-gray-700">Mặt hàng</th><th className="p-3 font-bold text-center bg-blue-50">Vùng 1</th><th className="p-3 font-bold text-center bg-orange-50">Vùng 2</th></tr></thead>
                      <tbody className="divide-y divide-gray-100">
                          {Object.keys(bulkInputs).map((name) => (
                              <tr key={name}>
                                  <td className="p-3 font-bold text-gray-800">{name}</td>
                                  <td className="p-3 bg-blue-50/30 min-w-[190px]"><Input type="number" inputMode="numeric" className="h-12 text-center text-lg font-mono font-bold border-blue-200" value={bulkInputs[name].p1 || ""} onChange={(e) => setBulkInputs(prev => ({...prev, [name]: {...prev[name], p1: Number(e.target.value)}}))} /></td>
                                  <td className="p-3 bg-orange-50/30 min-w-[190px]"><Input type="number" inputMode="numeric" className="h-12 text-center text-lg font-mono font-bold border-orange-200" value={bulkInputs[name].p2 || ""} onChange={(e) => setBulkInputs(prev => ({...prev, [name]: {...prev[name], p2: Number(e.target.value)}}))} /></td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
              <DialogFooter><Button onClick={handleSaveBulk} disabled={isSavingBulk} className="bg-blue-600 w-full md:w-auto">{isSavingBulk ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2"/>} Lưu toàn bộ</Button></DialogFooter>
          </DialogContent>
      </Dialog>

      <FuelStudio isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} displayedPrices={displayedPrices} />
    </div>
  );
}
