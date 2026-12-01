"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Image as ImageIcon, Type, AlignLeft, MousePointer2, Edit3, FolderOpen, BookmarkPlus, Eye, Download, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

type StudioPrice = { id: string; p1: string; d1: string; p2: string; d2: string; diff: string; c1_val: number; c2_val: number; diff_val: number; };

export default function FuelStudio({ isOpen, onClose, displayedPrices }: { isOpen: boolean, onClose: () => void, displayedPrices: any[] }) {
    const posterRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [datePos, setDatePos] = useState({ x: 50, y: 100 }); 
    const [tablePos, setTablePos] = useState({ x: 50, y: 250 }); 
    const [draggingBlock, setDraggingBlock] = useState<'date' | 'table' | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [isStudioEditMode, setIsStudioEditMode] = useState(false);
    const [studioPrices, setStudioPrices] = useState<StudioPrice[]>([]);
    
    // Canvas settings
    const [canvasBgImage, setCanvasBgImage] = useState<string>("#ffffff");
    const [canvasWidth, setCanvasWidth] = useState(1080);
    const [canvasHeight, setCanvasHeight] = useState(1080);
    const [overlayColor, setOverlayColor] = useState("#000000"); 
    const [overlayShadow, setOverlayShadow] = useState("none"); 
    const [overlayFont, setOverlayFont] = useState("sans-serif");
    const [overlaySize, setOverlaySize] = useState(22); 
    const [overlayRowGap, setOverlayRowGap] = useState(25); 
    const [overlayBold, setOverlayBold] = useState(true);
    const [overlayItalic, setOverlayItalic] = useState(false);
    const [colorPrice1, setColorPrice1] = useState("#000000");
    const [colorDiff1, setColorDiff1] = useState("#000000");
    const [colorPrice2, setColorPrice2] = useState("#000000");
    const [colorDiff2, setColorDiff2] = useState("#000000");
    const [colorDiff21, setColorDiff21] = useState("#000000");
    const [useAutoColor, setUseAutoColor] = useState(false);
    const [tableWidth, setTableWidth] = useState(900); 
    const [colGap, setColGap] = useState(20); 
    const [groupGap, setGroupGap] = useState(40); 
    const [customDateText, setCustomDateText] = useState<string>("");

    useEffect(() => {
        if (isOpen) {
            const initData: StudioPrice[] = displayedPrices.map(item => ({
                id: item.id, p1: item.priceArea1.toLocaleString(), d1: item.calcDiff1 !== 0 ? `${item.calcDiff1 > 0 ? '+' : ''}${item.calcDiff1.toLocaleString()}` : '0', p2: item.priceArea2.toLocaleString(), d2: item.calcDiff2 !== 0 ? `${item.calcDiff2 > 0 ? '+' : ''}${item.calcDiff2.toLocaleString()}` : '0', diff: item.diffArea2vs1 !== 0 ? `${item.diffArea2vs1 > 0 ? '+' : ''}${item.diffArea2vs1.toLocaleString()}` : '0', c1_val: item.calcDiff1, c2_val: item.calcDiff2, diff_val: item.diffArea2vs1
            }));
            setStudioPrices(initData);
        }
    }, [isOpen, displayedPrices]);

    const saveTemplate = () => {
        const configToSave = { datePos, tablePos, canvasWidth, canvasHeight, overlayColor, overlayShadow, overlayFont, overlaySize, overlayRowGap, overlayBold, overlayItalic, colorPrice1, colorDiff1, colorPrice2, colorDiff2, colorDiff21, useAutoColor, tableWidth, colGap, groupGap };
        localStorage.setItem("ctv_studio_template", JSON.stringify(configToSave));
        toast.success("Đã lưu mẫu cấu hình!");
    };

    const loadTemplate = () => {
        const saved = localStorage.getItem("ctv_studio_template");
        if (saved) {
            const t = JSON.parse(saved);
            setDatePos(t.datePos); setTablePos(t.tablePos); setCanvasWidth(t.canvasWidth); setCanvasHeight(t.canvasHeight); setOverlayColor(t.overlayColor); setOverlayShadow(t.overlayShadow); setOverlayFont(t.overlayFont); setOverlaySize(t.overlaySize); setOverlayRowGap(t.overlayRowGap); setOverlayBold(t.overlayBold); setOverlayItalic(t.overlayItalic); setColorPrice1(t.colorPrice1); setColorDiff1(t.colorDiff1); setColorPrice2(t.colorPrice2); setColorDiff2(t.colorDiff2); setColorDiff21(t.colorDiff21); setUseAutoColor(t.useAutoColor); setTableWidth(t.tableWidth); setColGap(t.colGap); setGroupGap(t.groupGap);
            toast.success("Đã ốp mẫu cấu hình thành công!");
        } else toast.error("Chưa có mẫu nào được lưu trước đây.");
    };

    const handleStudioEdit = (id: string, field: keyof StudioPrice, value: string) => setStudioPrices(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));

    const handleMouseDown = (e: React.MouseEvent, block: 'date' | 'table') => {
        if (isStudioEditMode || isPreviewMode) return; 
        const rect = (e.target as HTMLElement).getBoundingClientRect();
        const parentRect = posterRef.current?.getBoundingClientRect();
        if (!parentRect) return;
        setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        setDraggingBlock(block);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!draggingBlock || !posterRef.current || isStudioEditMode || isPreviewMode) return;
        const parentRect = posterRef.current.getBoundingClientRect();
        let newX = e.clientX - parentRect.left - dragOffset.x;
        let newY = e.clientY - parentRect.top - dragOffset.y;
        if (draggingBlock === 'date') setDatePos({ x: newX, y: newY });
        if (draggingBlock === 'table') setTablePos({ x: newX, y: newY });
    };

    const handleMouseUp = () => setDraggingBlock(null);

    const applyBackgroundImage = (source: string) => {
        setCanvasBgImage(`url("${source}")`);
        const img = new globalThis.Image();
        img.crossOrigin = "anonymous";
        img.onload = function() {
            setCanvasWidth(img.width);
            setCanvasHeight(img.height);
            toast.success(`Đã tải phôi ảnh: ${img.width}x${img.height}px`);
        };
        img.onerror = () => toast.error("Không thể đọc ảnh đã chọn.");
        img.src = source;
    };

    const handleBgUpload = (file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const dataUrl = reader.result as string;
            applyBackgroundImage(dataUrl);
        };
        reader.readAsDataURL(file);
    };

    const exportToImage = async () => {
        if (!posterRef.current) return;
        setIsExporting(true); setIsPreviewMode(true);
        setTimeout(async () => {
            try {
                const { toPng } = await import('html-to-image');
                const dataUrl = await toPng(posterRef.current!, { pixelRatio: 1, cacheBust: true, skipAutoScale: true });
                const link = document.createElement('a');
                link.download = `Bang_Gia_${new Date().toLocaleDateString('vi-VN').replace(/\//g, '-')}.png`;
                link.href = dataUrl; link.click(); toast.success("Đã tải ảnh thành công!");
            } catch (err) { toast.error("Lỗi xuất ảnh! Vui lòng thử lại."); } finally { setIsExporting(false); setIsPreviewMode(false); }
        }, 300);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
            <DialogContent aria-describedby={undefined} className="!max-w-[98vw] !w-[98vw] sm:!max-w-[98vw] bg-slate-100 border-none shadow-2xl h-[98vh] overflow-hidden flex flex-col p-0">
                <DialogHeader className="px-3 md:px-6 py-3 md:py-4 border-b bg-white flex-shrink-0">
                    <DialogTitle className="flex flex-col md:flex-row md:items-center justify-between w-full text-base md:text-xl font-bold gap-3">
                        <div className="flex items-center gap-2"><ImageIcon className="text-blue-600 w-5 h-5 md:w-6 md:h-6"/> Studio Canh Chỉnh Tự Động</div>
                        <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-300 shadow-inner overflow-x-auto w-full md:w-auto md:mr-6 shrink-0 gap-1">
                            <Button variant="outline" size="sm" onClick={loadTemplate} className="text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100 flex-1 md:flex-none text-xs">
                                <FolderOpen className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" /> Tải Mẫu
                            </Button>
                            <Button variant="outline" size="sm" onClick={saveTemplate} className="text-emerald-600 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 flex-1 md:flex-none text-xs">
                                <BookmarkPlus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" /> Lưu làm Mẫu
                            </Button>
                            <div className="w-px bg-gray-300 mx-1"></div>
                            <Button variant={!isStudioEditMode && !isPreviewMode ? "default" : "ghost"} size="sm" className={`flex-1 md:flex-none text-xs ${!isStudioEditMode && !isPreviewMode ? "bg-blue-600 shadow text-white" : "text-gray-500"}`} onClick={() => {setIsStudioEditMode(false); setIsPreviewMode(false);}}>
                                <MousePointer2 className="w-3 h-3 md:w-4 md:h-4 mr-1" /> Kéo thả
                            </Button>
                            <Button variant={isStudioEditMode ? "default" : "ghost"} size="sm" className={`flex-1 md:flex-none text-xs ${isStudioEditMode ? "bg-red-500 shadow text-white" : "text-gray-500"}`} onClick={() => { setIsStudioEditMode(true); setIsPreviewMode(false); }}>
                                <Edit3 className="w-3 h-3 md:w-4 md:h-4 mr-1" /> Sửa tay
                            </Button>
                        </div>
                    </DialogTitle>
                    <DialogDescription className="hidden">Giao diện tùy chỉnh và xuất ảnh Studio</DialogDescription>
                </DialogHeader>

                <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
                    <div className="w-full lg:w-96 bg-white p-4 lg:p-6 border-b lg:border-b-0 lg:border-r border-gray-200 overflow-y-auto flex-shrink-0 h-[40vh] lg:h-auto">
                        <div className="space-y-4 lg:space-y-6">
                            <div className="p-3 lg:p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-2 lg:space-y-3">
                                <Label className="text-xs lg:text-sm font-bold text-blue-900 flex items-center gap-2"><ImageIcon className="w-4 h-4"/> 1. Tải Phôi Ảnh (Background)</Label>
                                <ImageSourcePicker onFileSelected={handleBgUpload} onLibrarySelected={applyBackgroundImage} title="Chọn phôi ảnh">
                                    {(open) => (
                                        <Button type="button" variant="outline" size="sm" onClick={open} className="w-full justify-start bg-white text-xs">
                                            <ImageIcon className="mr-2 h-4 w-4" /> Từ máy hoặc thư viện web
                                        </Button>
                                    )}
                                </ImageSourcePicker>
                            </div>

                            <div className="p-3 lg:p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3 lg:space-y-4">
                                <Label className="text-xs lg:text-sm font-bold text-gray-800 flex items-center gap-2"><Type className="w-4 h-4 text-orange-500"/> 2. Tùy chỉnh Font chữ</Label>
                                <div className="flex gap-2">
                                    <div className="w-1/3">
                                        <Label className="text-[10px] lg:text-xs text-gray-500">Màu chữ</Label>
                                        <Input type="color" value={overlayColor} onChange={e => setOverlayColor(e.target.value)} className="w-full h-8 lg:h-10 p-1 mt-1 cursor-pointer border-none" />
                                    </div>
                                    <div className="w-2/3">
                                        <Label className="text-[10px] lg:text-xs text-gray-500">Kiểu Font</Label>
                                        <select value={overlayFont} onChange={e => setOverlayFont(e.target.value)} className="w-full mt-1 border rounded-md p-1 lg:p-2 h-8 lg:h-10 text-xs lg:text-sm bg-white outline-none">
                                            <option value="sans-serif">Sans-serif</option>
                                            <option value="Arial">Arial</option>
                                            <option value="'Roboto', sans-serif">Roboto</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant={overlayBold ? "default" : "outline"} onClick={() => setOverlayBold(!overlayBold)} className="flex-1 font-bold text-xs h-8 lg:h-9">B Đậm</Button>
                                    <Button size="sm" variant={overlayItalic ? "default" : "outline"} onClick={() => setOverlayItalic(!overlayItalic)} className="flex-1 italic text-xs h-8 lg:h-9">I Nghiêng</Button>
                                </div>
                                <div>
                                    <Label className="text-[10px] lg:text-xs text-gray-500 flex justify-between"><span>Cỡ chữ</span> <span>{overlaySize}px</span></Label>
                                    <input type="range" min="15" max="60" value={overlaySize} onChange={e => setOverlaySize(Number(e.target.value))} className="w-full mt-1 accent-blue-600" />
                                </div>
                            </div>

                            <div className="p-3 lg:p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
                                <Label className="text-xs lg:text-sm font-bold text-gray-800 flex items-center gap-2"><AlignLeft className="w-4 h-4 text-purple-600"/> 3. Chỉnh Màu (5 Cột)</Label>
                                <div className="grid grid-cols-2 gap-x-2 gap-y-2 lg:gap-y-3">
                                    <div><Label className="text-[9px] lg:text-[10px] font-bold text-gray-700">Giá Vùng 1</Label><Input type="color" value={colorPrice1} onChange={e => setColorPrice1(e.target.value)} className="w-6 h-6 lg:w-8 lg:h-8 p-0 border-none" /></div>
                                    <div><Label className="text-[9px] lg:text-[10px] font-bold text-gray-700">(+/-) Vùng 1</Label><Input type="color" value={colorDiff1} onChange={e => setColorDiff1(e.target.value)} className="w-6 h-6 lg:w-8 lg:h-8 p-0 border-none" /></div>
                                    <div><Label className="text-[9px] lg:text-[10px] font-bold text-gray-700">Giá Vùng 2</Label><Input type="color" value={colorPrice2} onChange={e => setColorPrice2(e.target.value)} className="w-6 h-6 lg:w-8 lg:h-8 p-0 border-none" /></div>
                                    <div><Label className="text-[9px] lg:text-[10px] font-bold text-gray-700">(+/-) Vùng 2</Label><Input type="color" value={colorDiff2} onChange={e => setColorDiff2(e.target.value)} className="w-6 h-6 lg:w-8 lg:h-8 p-0 border-none" /></div>
                                    <div className="col-span-2"><Label className="text-[9px] lg:text-[10px] font-bold text-gray-700">Chênh Lệch V2 - V1</Label><Input type="color" value={colorDiff21} onChange={e => setColorDiff21(e.target.value)} className="w-6 h-6 lg:w-8 lg:h-8 p-0 border-none" /></div>
                                </div>
                                <label className="flex items-start gap-2 text-[10px] lg:text-xs text-gray-600 cursor-pointer mt-2 p-2 bg-white rounded border shadow-sm">
                                    <input type="checkbox" checked={useAutoColor} onChange={(e) => setUseAutoColor(e.target.checked)} className="rounded text-purple-600 w-3 h-3 lg:w-4 lg:h-4 mt-1" />
                                    <span>Bật màu tự động cho (+/-) (Tăng = Đỏ, Giảm = Xanh lá)</span>
                                </label>
                            </div>

                            <div className="p-3 lg:p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
                                <Label className="text-xs lg:text-sm font-bold text-gray-800 flex items-center gap-2"><AlignLeft className="w-4 h-4 text-emerald-500"/> 4. Căn Chỉnh Khoảng Cách</Label>
                                <div>
                                    <Label className="text-[10px] lg:text-[11px] text-gray-500 flex justify-between"><span>Rộng bảng</span> <span>{tableWidth}px</span></Label>
                                    <input type="range" min="400" max="1500" value={tableWidth} onChange={e => setTableWidth(Number(e.target.value))} className="w-full mt-1 accent-emerald-600" />
                                </div>
                                <div>
                                    <Label className="text-[10px] lg:text-[11px] text-gray-500 flex justify-between"><span>K.cách Giá đến (+/-)</span> <span>{colGap}px</span></Label>
                                    <input type="range" min="0" max="150" value={colGap} onChange={e => setColGap(Number(e.target.value))} className="w-full mt-1 accent-blue-500" />
                                </div>
                                <div>
                                    <Label className="text-[10px] lg:text-[11px] text-gray-500 flex justify-between"><span>K.cách giữa Vùng</span> <span>{groupGap}px</span></Label>
                                    <input type="range" min="0" max="200" value={groupGap} onChange={e => setGroupGap(Number(e.target.value))} className="w-full mt-1 accent-orange-500" />
                                </div>
                                <div>
                                    <Label className="text-[10px] lg:text-[11px] text-gray-500 flex justify-between"><span>Dãn hàng dọc</span> <span>{overlayRowGap}px</span></Label>
                                    <input type="range" min="0" max="60" value={overlayRowGap} onChange={e => setOverlayRowGap(Number(e.target.value))} className="w-full mt-1 accent-purple-500" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="mt-4 lg:mt-6 mb-8 lg:mb-0 flex gap-2">
                            <Button 
                                onClick={() => setIsPreviewMode(!isPreviewMode)} 
                                variant={isPreviewMode ? "default" : "outline"}
                                className={`flex-1 h-12 lg:h-14 shadow-md ${isPreviewMode ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'border-indigo-600 text-indigo-700 hover:bg-indigo-50'}`}
                            >
                                <Eye className="w-4 h-4 mr-2" /> Xem Trước Ảnh
                            </Button>
                            <Button 
                                onClick={exportToImage} 
                                disabled={isExporting} 
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 lg:h-14 shadow-lg"
                            >
                                {isExporting ? <RotateCcw className="w-4 h-4 lg:w-5 lg:h-5 mr-2 animate-spin"/> : <Download className="w-4 h-4 lg:w-5 lg:h-5 mr-2" />}
                                TẢI ẢNH NGAY
                            </Button>
                        </div>
                    </div>

                    <div 
                        className={`flex-1 p-2 lg:p-6 overflow-auto flex justify-center items-start relative h-[60vh] lg:h-auto ${isPreviewMode ? 'bg-slate-900' : 'bg-gray-200'}`}
                        onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}
                    >
                        <div className={`shrink-0 shadow-2xl transition-all ${isStudioEditMode ? 'border-red-500 ring-4 ring-red-200' : isPreviewMode ? 'border-transparent shadow-none' : 'border border-gray-300'}`} style={{ transformOrigin: 'top center', transform: 'scale(0.8)' }}>
                            <div 
                                ref={posterRef} className="relative overflow-hidden" 
                                style={{
                                    width: `${canvasWidth}px`, height: `${canvasHeight}px`,
                                    backgroundImage: canvasBgImage.includes('url') ? canvasBgImage : 'none',
                                    backgroundColor: canvasBgImage.startsWith('#') || canvasBgImage.startsWith('rgb') ? canvasBgImage : 'transparent',
                                    backgroundSize: '100% 100%', backgroundPosition: 'center', backgroundRepeat: 'no-repeat',
                                }}
                            >
                                <div 
                                    className={`absolute inline-block z-10 draggable-block p-2 rounded transition-colors ${isPreviewMode ? 'border-none bg-transparent' : isStudioEditMode ? 'border-dashed border-red-400 bg-red-50/10 cursor-text border-[1px]' : 'cursor-move border-2 border-dashed border-[#9ca3af] bg-[#ffffff15]'}`} 
                                    style={{ top: datePos.y, left: datePos.x }}
                                    onMouseDown={(e) => handleMouseDown(e, 'date')}
                                >
                                    <div 
                                        contentEditable={isStudioEditMode} suppressContentEditableWarning={true}
                                        onBlur={(e) => setCustomDateText(e.currentTarget.innerText)}
                                        style={{ color: overlayColor, fontFamily: overlayFont, fontWeight: overlayBold ? 'bold' : 'normal', fontStyle: overlayItalic ? 'italic' : 'normal', fontSize: `${overlaySize + 4}px`, textShadow: overlayShadow, outline: 'none' }} 
                                        className={`whitespace-pre-wrap ${!isStudioEditMode ? 'pointer-events-none' : ''}`}
                                    >
                                        {customDateText}
                                    </div>
                                </div>
                                <div 
                                    className={`absolute z-10 draggable-block p-2 rounded transition-colors ${isPreviewMode ? 'border-none bg-transparent' : isStudioEditMode ? 'border-dashed border-red-400 bg-red-50/10 border-[1px]' : 'cursor-move border-2 border-dashed border-[#9ca3af] bg-[#ffffff15]'}`}
                                    style={{ top: tablePos.y, left: tablePos.x, width: `${tableWidth}px` }}
                                    onMouseDown={(e) => handleMouseDown(e, 'table')}
                                >
                                    <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse', fontFamily: overlayFont, fontWeight: overlayBold ? 'bold' : 'normal', fontStyle: overlayItalic ? 'italic' : 'normal', fontSize: `${overlaySize}px`, textShadow: overlayShadow }} className={!isStudioEditMode ? "pointer-events-none" : ""}>
                                        <tbody>
                                            {studioPrices.map(item => {
                                                const getSignColor = (val: number, defaultColor: string) => {
                                                    if (!useAutoColor) return defaultColor;
                                                    return val > 0 ? '#ef4444' : val < 0 ? '#10b981' : defaultColor;
                                                };
                                                const cellStyle = { paddingTop: `${overlayRowGap}px`, paddingBottom: `${overlayRowGap}px`, outline: 'none', cursor: isStudioEditMode ? 'text' : 'inherit', border: isStudioEditMode && !isPreviewMode ? '1px dashed rgba(239,68,68,0.3)' : 'none' };
                                                return (
                                                    <tr key={item.id}>
                                                        <td contentEditable={isStudioEditMode} suppressContentEditableWarning={true} onBlur={(e) => handleStudioEdit(item.id, 'p1', e.currentTarget.innerText)} style={{ ...cellStyle, paddingLeft: 0, paddingRight: 0, textAlign: 'right', width: '20%', color: colorPrice1 }}>{item.p1}</td>
                                                        <td contentEditable={isStudioEditMode} suppressContentEditableWarning={true} onBlur={(e) => handleStudioEdit(item.id, 'd1', e.currentTarget.innerText)} style={{ ...cellStyle, paddingLeft: `${colGap}px`, paddingRight: 0, textAlign: 'left', width: '15%', color: getSignColor(item.c1_val, colorDiff1) }}>{item.d1}</td>
                                                        <td contentEditable={isStudioEditMode} suppressContentEditableWarning={true} onBlur={(e) => handleStudioEdit(item.id, 'p2', e.currentTarget.innerText)} style={{ ...cellStyle, paddingLeft: `${groupGap}px`, paddingRight: 0, textAlign: 'right', width: '25%', color: colorPrice2 }}>{item.p2}</td>
                                                        <td contentEditable={isStudioEditMode} suppressContentEditableWarning={true} onBlur={(e) => handleStudioEdit(item.id, 'd2', e.currentTarget.innerText)} style={{ ...cellStyle, paddingLeft: `${colGap}px`, paddingRight: 0, textAlign: 'left', width: '15%', color: getSignColor(item.c2_val, colorDiff2) }}>{item.d2}</td>
                                                        <td contentEditable={isStudioEditMode} suppressContentEditableWarning={true} onBlur={(e) => handleStudioEdit(item.id, 'diff', e.currentTarget.innerText)} style={{ ...cellStyle, paddingLeft: `${groupGap}px`, paddingRight: 0, textAlign: 'center', width: '25%', color: getSignColor(item.diff_val, colorDiff21) }}>{item.diff}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
