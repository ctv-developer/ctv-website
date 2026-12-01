"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { MapPin, Phone, Mail, ArrowRight, Store, Check, Copy } from "lucide-react";
import { useSiteConfig } from "@/hooks/use-site-config";

// 👉 ĐÃ SỬA: Đưa các Icon component ra bên ngoài để tránh tạo lại khi render (Fix lỗi build React Compiler)
const Facebook = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
);

const Youtube = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" /><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" /></svg>
);

export default function Footer() {
  const { config } = useSiteConfig();

  // Biến cờ: Kiểm tra xem data đã tải xong chưa
  const isReady = !!config;
  const [copied, setCopied] = useState(false);
  const phone = config?.phone || "Đang cập nhật...";
  const emails = config?.emails?.length ? config.emails : [config?.email || "Đang cập nhật..."];
  const address = config?.address || "Đang cập nhật...";
  const officeAddress = config?.address2 || "Đang cập nhật..."; 
  const facebook = config?.facebook && config.facebook !== "#" ? config.facebook : null;
  const zalo = config?.zalo && config.zalo !== "#" ? config.zalo : null;
  const youtube = config?.youtube_link && config.youtube_link !== "#" ? config.youtube_link : null;
  
  // HÀM XỬ LÝ COPY INFO
  const handleCopyInfo = () => {
    const textToCopy = `CÔNG TY CỔ PHẦN THƯƠNG MẠI VÀ DỊCH VỤ CTV\nMST: 0312079358\nĐịa chỉ: ${address}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer suppressHydrationWarning className="w-full border-t border-slate-200 shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.08)] relative z-10 bg-[#1352a1] overflow-hidden">
    
      <div className="hidden lg:flex w-full relative items-stretch min-h-[280px] bg-[#1352a1] overflow-hidden">
        
        {/* --- KHỐI 1: CỘT TRÁI (100% NỀN TRẮNG CHỨA LOGO) --- */}
        <div className="w-[35%] xl:w-[40%] bg-white flex justify-center items-center relative z-10 pr-8 lg:pr-12 xl:pr-16">
          <div className="w-full max-w-[426px] px-4 flex flex-col items-center text-center justify-center">
            <div className="space-y-4 w-full">
              <Link href="/" className="block w-full">
                <Image
                  src="/logoctv.jpg"
                  alt="Logo CTV"
                  width={140}
                  height={80}
                  className="object-contain opacity-90 hover:opacity-100 transition-opacity rounded-sm mx-auto"
                />
                <div className="mt-4 mb-1">
                  <span className="block text-[#1352a1] font-extrabold text-[17px] leading-snug whitespace-nowrap tracking-tight">
                    CÔNG TY CỔ PHẦN THƯƠNG MẠI VÀ DỊCH VỤ CTV
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* --- KHỐI 2: CỘT GIỮA (SÓNG ĐỎ GỐC KẸP GIỮA) --- */}
        <div className="w-[120px] lg:w-[150px] xl:w-[180px] shrink-0 relative z-20 bg-[#1352a1] -ml-[1px] -mr-[1px]">
          <svg viewBox="0 0 123 93" preserveAspectRatio="none" className="absolute inset-0 w-full h-full block z-20">
            <g transform="matrix(1,0,0,1,-556.295,-1078.51267)">
              <g transform="matrix(4.166667,0,0,4.166667,0,0)">
                <g transform="matrix(0.599909,0.800068,0.800068,-0.599909,130.445978,264.77407)">
                  <path d="M14.842,-7.298 C14.842,-7.298 20.186,-1.561 13.265,8.957 C5.626,20.566 14.842,29.493 14.842,29.493 L -1000,29.493 L -1000,-7.298 Z" fill="#ffffff" />
                  <path d="M14.842,-7.298C14.842,-7.298 20.186,-1.561 13.265,8.957C5.626,20.566 14.842,29.493 14.842,29.493C14.842,29.493 10.748,23.207 17.541,14.697C25.754,4.408 14.842,-7.298 14.842,-7.298" fill="#e31837" fillRule="nonzero" />
                </g>
              </g>
            </g>
          </svg>
        </div>

        {/* --- KHỐI 3: CỘT PHẢI (100% NỀN XANH CHỨA THÔNG TIN) --- */}
        <div className="flex-1 flex flex-col justify-center pl-[30px] lg:pl-[60px] xl:pl-[90px] pr-6 py-8 relative z-10 bg-[#1352a1]">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 w-full max-w-5xl">
            
            {/* THÔNG TIN LIÊN HỆ */}
            <div className="xl:col-span-2 space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e31837]"></span>
                Thông tin liên hệ
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 group">
                  <div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <MapPin className="w-4 h-4 text-white" />
                  </div>
                  <span>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Địa chỉ</span>
                    <span className="text-white text-sm font-medium leading-relaxed" key={`addr-${isReady}`}>
                      {address}
                    </span>
                  </span>
                </li>

                <li className="flex items-start gap-3 group">
                  <div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <MapPin className="w-4 h-4 text-white" />
                  </div>
                  <span>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Văn phòng giao dịch</span>
                    <span className="text-white text-sm font-medium leading-relaxed" key={`office-${isReady}`}>
                      {officeAddress}
                    </span>
                  </span>
                </li>

                <li className="flex items-center gap-3 group">
                  <div className="p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <Phone className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Hotline tư vấn</span>
                    <a href={`tel:${phone}`} className="hover:text-[#ffde00] transition-colors font-bold text-lg text-white" key={`phone-${isReady}`}>
                      {phone}
                    </a>
                  </div>
                </li>

                <li className="flex items-center gap-3 group">
                  <div className="p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <Mail className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Email liên hệ</span>
                    <div className="flex flex-col gap-1">
                      {emails.map((email) => (
                        <a href={`mailto:${email}`} className="hover:text-[#ffde00] transition-colors break-all text-white text-sm font-medium" key={`email-${email}-${isReady}`}>
                          {email}
                        </a>
                      ))}
                    </div>
                  </div>
                </li>

                {/* Gom MST và Nút Copy vào 1 khối để không bị lặp chữ */}
                <li className="flex items-start gap-3 group pt-2">
                  <div className="p-1.5 bg-transparent rounded-md shrink-0"></div>
                  <div>
                    <span className="block text-white font-bold text-[17px] mb-3">MST: 0312079358</span>
                    <button 
                      onClick={handleCopyInfo}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-white/10 hover:bg-[#e31837] border border-white/20 hover:border-transparent text-white rounded-lg transition-all text-sm font-semibold shadow-sm w-fit"
                    >
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-blue-200" />}
                      {copied ? "Đã sao chép" : "Sao chép thông tin"}
                    </button>
                  </div>
                </li>
              </ul>
            </div>

            {/* LIÊN KẾT & MẠNG XÃ HỘI */}
            <div className="space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e31837]"></span>
                Liên kết
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/gioi-thieu-chung" className="flex items-center gap-2 text-sm text-blue-100 hover:text-white hover:translate-x-1 transition-all group font-medium">
                    <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-[#e31837] transition-colors" /> Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link href="/tuyen-dung" className="flex items-center gap-2 text-sm text-blue-100 hover:text-white hover:translate-x-1 transition-all group font-medium">
                    <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-[#e31837] transition-colors" /> Tuyển dụng
                  </Link>
                </li>
                <li>
                  <Link href="/tin-tuc" className="flex items-center gap-2 text-sm text-blue-100 hover:text-white hover:translate-x-1 transition-all group font-medium">
                    <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-[#e31837] transition-colors" /> Tin tức
                  </Link>
                </li>
                <li className="pt-3 border-b border-blue-800/50 pb-4">
                  <Link
                    href="/he-thong-cua-hang"
                    className="inline-flex items-center gap-2 bg-[#e31837] hover:bg-red-700 text-white text-sm px-4 py-2.5 rounded-lg transition-all font-bold shadow-lg hover:-translate-y-0.5"
                  >
                    <Store className="w-4 h-4" /> Hệ thống cửa hàng
                  </Link>
                </li>

                {/* MẠNG XÃ HỘI */}
                <li className="pt-2">
                  <span className="block text-blue-200 text-xs mb-2 font-medium">Kết nối với chúng tôi:</span>
                  <div className="flex gap-2" key={`socials-${isReady}`}>
                    {facebook && (
                      <Link href={facebook} target="_blank" className="p-2 bg-white/10 text-white rounded-full hover:bg-blue-600 transition-all shadow-sm">
                        <Facebook className="w-4 h-4" />
                      </Link>
                    )}
                    {zalo && (
                      <Link href={zalo} target="_blank" className="p-2 bg-white/10 text-white rounded-full flex items-center justify-center font-bold text-[10px] w-8 h-8 shadow-sm hover:bg-blue-500 transition-all">
                        Zalo
                      </Link>
                    )}
                    {youtube && (
                      <Link href={youtube} target="_blank" className="p-2 bg-white/10 text-white rounded-full hover:bg-[#e31837] transition-all flex items-center justify-center shadow-sm">
                        <Youtube className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </li>
              </ul>
            </div>
            
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. MOBILE FOOTER
          ========================================================================= */}
      <div className="flex lg:hidden flex-col w-full relative bg-[#1352a1]">
        <div className="w-full bg-white px-6 pt-8 pb-6 flex flex-col items-center text-center relative z-20">
          <Link href="/" className="block w-fit mx-auto">
            <Image src="/logoctv.jpg" alt="Logo CTV" width={140} height={80} className="object-contain opacity-90 rounded-sm mx-auto" />
            <span className="block text-[#1352a1] font-extrabold mb-1 mt-4 text-[13px] leading-snug">
              CÔNG TY CỔ PHẦN THƯƠNG MẠI VÀ DỊCH VỤ CTV<br />
            </span>
            <span className="block text-[#e31837] font-bold text-xs mt-1">MST: 0312079358</span>
          </Link>
        </div>
        <div className="w-full h-[30px] flex flex-col items-stretch relative z-30 pointer-events-none -mt-[1px] -mb-[1px]">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full flex-1 block">
            <rect width="100" height="100" fill="#ffffff" />
            <path d="M100,0 C60,15 40,70 0,60 L0,100 L100,100 Z" fill="#1352a1" />
            <path d="M100,0 C60,15 40,70 0,60 L0,85 C40,85 60,40 100,25 Z" fill="#e31837" />
          </svg>
        </div>
        <div className="w-full bg-[#1352a1] px-6 pt-6 pb-8 relative z-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#e31837]"></span> Thông tin liên hệ</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3"><div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0"><MapPin className="w-4 h-4 text-white" /></div><span><span className="block text-blue-100 text-xs mb-0.5 font-medium">Trụ sở chính</span><span className="text-white text-sm font-medium" key={`m-addr-${isReady}`}>{address}</span></span></li>
                <li className="flex items-start gap-3"><div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0"><MapPin className="w-4 h-4 text-white" /></div><span><span className="block text-blue-100 text-xs mb-0.5 font-medium">Văn phòng giao dịch</span><span className="text-white text-sm font-medium" key={`m-office-${isReady}`}>{officeAddress}</span></span></li>
                <li className="flex items-center gap-3"><div className="p-1.5 bg-white/10 rounded-md shrink-0"><Phone className="w-4 h-4 text-white" /></div><div><span className="block text-blue-100 text-xs mb-0.5 font-medium">Hotline tư vấn</span><a href={`tel:${phone}`} className="hover:text-[#ffde00] font-bold text-lg text-white" key={`m-phone-${isReady}`}>{phone}</a></div></li>
                <li className="flex items-start gap-3"><div className="p-1.5 bg-white/10 rounded-md shrink-0"><Mail className="w-4 h-4 text-white" /></div><div><span className="block text-blue-100 text-xs mb-0.5 font-medium">Email liên hệ</span><div className="flex flex-col gap-1">{emails.map((email) => <a href={`mailto:${email}`} className="hover:text-[#ffde00] break-all text-white text-sm font-medium" key={`m-email-${email}-${isReady}`}>{email}</a>)}</div></div></li>
                
                {/* Nút Copy trên giao diện Mobile */}
                <li className="pt-4 flex flex-col gap-3">
                  <button 
                    onClick={handleCopyInfo}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-[#e31837] border border-white/20 active:border-transparent text-white rounded-lg transition-all text-sm font-semibold shadow-sm w-full"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-blue-200" />}
                    {copied ? "Đã sao chép" : "Sao chép thông tin"}
                  </button>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#e31837]"></span> Liên kết</h3>
              <ul className="space-y-3">
                {["Giới thiệu", "Tuyển dụng", "Tin tức"].map(link => <li key={link}><Link href="#" className="flex items-center gap-2 text-sm text-blue-100 group font-medium"><ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-[#e31837]" /> {link}</Link></li>)}
                <li className="pt-2 pb-3 border-b border-blue-800/50"><Link href="/he-thong-cua-hang" className="inline-flex items-center gap-2 text-sm bg-[#e31837] text-white px-4 py-2.5 rounded-lg font-bold shadow-lg shadow-black/20"><Store className="w-4 h-4" /> Hệ thống cửa hàng</Link></li>
                <li className="pt-2">
                  <span className="block text-blue-200 text-xs mb-2 font-medium">Kết nối với chúng tôi:</span>
                  <div className="flex gap-3" key={`m-socials-${isReady}`}>
                    {facebook && <Link href={facebook} target="_blank" className="p-2 bg-white/10 text-white rounded-full hover:bg-blue-600 transition-all"><Facebook className="w-4 h-4" /></Link>}
                    {zalo && <Link href={zalo} target="_blank" className="p-2 bg-white/10 text-white rounded-full flex items-center justify-center font-bold text-[10px] w-8 h-8 hover:bg-blue-500 transition-all">Zalo</Link>}
                    {youtube && <Link href={youtube} target="_blank" className="p-2 bg-white/10 text-white rounded-full flex items-center justify-center w-8 h-8 hover:bg-[#e31837] transition-all"><Youtube className="w-4 h-4" /></Link>}
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* --- BOTTOM BAR --- */}
      <div className="bg-[#0b3366] py-3.5 border-t border-[#1a5ba8] relative z-40">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-center items-center gap-4 text-xs md:text-sm text-blue-200 text-center">
          <p className="font-medium tracking-wide" key={`copy-${isReady}`}>CTV © {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
