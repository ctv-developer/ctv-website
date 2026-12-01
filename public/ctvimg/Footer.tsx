"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, ArrowRight, Store } from "lucide-react";
import { useSiteConfig } from "@/hooks/use-site-config";

export default function Footer() {
  const { config } = useSiteConfig();
  
  const Facebook = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
  );

  const Youtube = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" /><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" /></svg>
  );

  const isReady = !!config;
  const phone = config?.phone || "Đang cập nhật...";
  const email = config?.email || "Đang cập nhật...";
  const address = config?.address || "Đang cập nhật...";
  const officeAddress = config?.address2 || "Đang cập nhật..."; 
  const facebook = config?.facebook && config.facebook !== "#" ? config.facebook : null;
  const zalo = config?.zalo && config.zalo !== "#" ? config.zalo : null;
  const youtube = config?.youtube_link && config.youtube_link !== "#" ? config.youtube_link : null;
  
  return (
    <footer suppressHydrationWarning className="w-full border-t border-slate-200 shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.08)] relative z-10 overflow-hidden bg-[#1352a1]">
      
      {/* =========================================================================
          1. DESKTOP FOOTER
          ========================================================================= */}
      <div className="hidden lg:flex w-full relative items-stretch min-h-[280px]">

        {/* --- CỘT TRÁI: LOGO (nền trắng) --- */}
        <div className="w-[33%] xl:w-[38%] flex justify-center items-center relative z-20 py-8">
          {/* Nền trắng tuyệt đối cho cột trái */}
          <div className="absolute inset-0 bg-white" />
          <div className="w-full max-w-[380px] px-8 flex flex-col items-center text-center justify-center relative z-10">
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

        {/* --- KHỐI GIỮA: SVG ĐƯỜNG CONG CHỮ S + SÓNG ĐỎ --- */}
        {/*
          SVG này vẽ 2 lớp:
          1. Mảng trắng hình tam giác cong (lấp đầy khoảng trắng còn lại bên trái)
          2. Dải đỏ chạy dọc đường cong chữ S

          viewBox="0 0 200 100" — tọa độ nội bộ
          preserveAspectRatio="none" — kéo dãn theo chiều cao thực tế footer

          Đường cong chữ S:
          - Bắt đầu từ góc trên trái (0,0)
          - Control point 1: (80, 0) kéo sang phải ở trên
          - Điểm giữa: (100, 50)  
          - Control point 2: (120, 100) kéo sang phải ở dưới
          - Kết thúc: (200, 100) góc dưới phải
          
          → Tạo chữ S: phần trên cong sang phải, phần dưới cũng cong sang phải
            giống hệt thiết kế Canva
        */}
        <div className="relative shrink-0 self-stretch z-30" style={{ width: '180px', marginLeft: '-1px', marginRight: '-1px' }}>
          <svg
            viewBox="0 0 200 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full block"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* LỚP 1: Mảng trắng — phủ toàn bộ phần trái của đường cong */}
            <path
              d="M0,0
                 C70,0 90,20 110,50
                 C130,80 150,100 200,100
                 L200,105 L0,105 Z"
              fill="white"
            />

            {/* LỚP 2: Sóng đỏ — dải mỏng chạy dọc theo đường cong chữ S */}
            <path
              d="M0,-8
                 C70,-8 90,12 110,42
                 C130,72 150,92 200,92
                 L200,108
                 C150,108 130,88 110,58
                 C90,28 70,8 0,8
                 Z"
              fill="#e31837"
            />
          </svg>
        </div>

        {/* --- CỘT PHẢI: THÔNG TIN LIÊN HỆ --- */}
        <div className="flex-1 relative z-20 flex flex-col justify-center pl-[60px] lg:pl-[80px] xl:pl-[100px] pr-6 py-8 bg-[#1352a1]">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 w-full max-w-5xl">
            
            <div className="xl:col-span-2 space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e31837]"></span> Thông tin liên hệ
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 group">
                  <div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <MapPin className="w-4 h-4 text-white" />
                  </div>
                  <span>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Địa chỉ</span>
                    <span className="text-white text-sm font-medium leading-relaxed" key={`addr-${isReady}`}>{address}</span>
                  </span>
                </li>
                <li className="flex items-start gap-3 group">
                  <div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <MapPin className="w-4 h-4 text-white" />
                  </div>
                  <span>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Văn phòng giao dịch</span>
                    <span className="text-white text-sm font-medium leading-relaxed" key={`office-${isReady}`}>{officeAddress}</span>
                  </span>
                </li>
                <li className="flex items-center gap-3 group">
                  <div className="p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <Phone className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Hotline tư vấn</span>
                    <a href={`tel:${phone}`} className="hover:text-[#ffde00] transition-colors font-bold text-lg text-white" key={`phone-${isReady}`}>{phone}</a>
                  </div>
                </li>
                <li className="flex items-center gap-3 group">
                  <div className="p-1.5 bg-white/10 rounded-md shrink-0 group-hover:bg-[#e31837] transition-colors">
                    <Mail className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <span className="block text-blue-200 text-xs mb-0.5 font-medium">Email liên hệ</span>
                    <a href={`mailto:${email}`} className="hover:text-[#ffde00] transition-colors break-all text-white text-sm font-medium" key={`email-${isReady}`}>{email}</a>
                  </div>
                </li>
                <li className="flex items-center gap-3 group">
                  <div className="p-1.5 bg-transparent rounded-md shrink-0"></div>
                  <div>
                    <span className="block text-white font-bold text-[17px]">MST: 0312079358</span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e31837]"></span> Liên kết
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
                  <Link href="/he-thong-cua-hang" className="inline-flex items-center gap-2 bg-[#e31837] hover:bg-red-700 text-white text-sm px-4 py-2.5 rounded-lg transition-all font-bold shadow-lg hover:-translate-y-0.5">
                    <Store className="w-4 h-4" /> Hệ thống cửa hàng
                  </Link>
                </li>
                <li className="pt-2">
                  <span className="block text-blue-200 text-xs mb-2 font-medium">Kết nối với chúng tôi:</span>
                  <div className="flex gap-2" key={`socials-${isReady}`}>
                    {facebook && (
                      <Link href={facebook} target="_blank" className="p-2 bg-white/10 text-white rounded-full hover:bg-blue-600 transition-all shadow-sm">
                        <Facebook className="w-4 h-4" />
                      </Link>
                    )}
                    {zalo && (
                      <Link href={zalo} target="_blank" className="p-2 bg-white/10 text-white rounded-full flex items-center justify-center font-bold text-[10px] w-8 h-8 shadow-sm">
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
            <Image src="/logoctv.jpg" alt="Logo CTV" width={140} height={80} className="object-contain opacity-90 rounded-sm mx-auto"/>
            <span className="block text-[#1352a1] font-extrabold mb-1 mt-4 text-[13px] leading-snug">CÔNG TY CỔ PHẦN THƯƠNG MẠI VÀ DỊCH VỤ CTV<br/></span>
            <span className="block text-[#e31837] font-bold text-xs mt-1">MST: 0312079358</span>
          </Link>
        </div>

        {/* Sóng chuyển tiếp mobile: trắng → xanh với dải đỏ */}
        <div className="w-full relative z-30 pointer-events-none" style={{ height: '40px', marginTop: '-1px', marginBottom: '-1px' }}>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
            {/* Nền trắng phần trên */}
            <path d="M0,0 L100,0 C70,10 30,30 0,35 Z" fill="white" />
            {/* Dải đỏ */}
            <path d="M0,32 C30,27 70,7 100,0 L100,6 C70,13 30,33 0,38 Z" fill="#e31837" />
            {/* Nền xanh phần dưới */}
            <rect x="0" y="35" width="100" height="5" fill="#1352a1" />
          </svg>
        </div>

        <div className="w-full bg-[#1352a1] px-6 pt-4 pb-8 relative z-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e31837]"></span> Thông tin liên hệ
              </h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0"><MapPin className="w-4 h-4 text-white"/></div>
                  <span>
                    <span className="block text-blue-100 text-xs mb-0.5 font-medium">Trụ sở chính</span>
                    <span className="text-white text-sm font-medium" key={`m-addr-${isReady}`}>{address}</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-0.5 p-1.5 bg-white/10 rounded-md shrink-0"><MapPin className="w-4 h-4 text-white"/></div>
                  <span>
                    <span className="block text-blue-100 text-xs mb-0.5 font-medium">Văn phòng giao dịch</span>
                    <span className="text-white text-sm font-medium" key={`m-office-${isReady}`}>{officeAddress}</span>
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="p-1.5 bg-white/10 rounded-md shrink-0"><Phone className="w-4 h-4 text-white"/></div>
                  <div>
                    <span className="block text-blue-100 text-xs mb-0.5 font-medium">Hotline tư vấn</span>
                    <a href={`tel:${phone}`} className="hover:text-[#ffde00] font-bold text-lg text-white" key={`m-phone-${isReady}`}>{phone}</a>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <div className="p-1.5 bg-white/10 rounded-md shrink-0"><Mail className="w-4 h-4 text-white"/></div>
                  <div>
                    <span className="block text-blue-100 text-xs mb-0.5 font-medium">Email liên hệ</span>
                    <a href={`mailto:${email}`} className="hover:text-[#ffde00] break-all text-white text-sm font-medium" key={`m-email-${isReady}`}>{email}</a>
                  </div>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="text-white font-bold text-base uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e31837]"></span> Liên kết
              </h3>
              <ul className="space-y-3">
                {[
                  { label: "Giới thiệu", href: "/gioi-thieu-chung" },
                  { label: "Tuyển dụng", href: "/tuyen-dung" },
                  { label: "Tin tức", href: "/tin-tuc" },
                ].map(link => (
                  <li key={link.label}>
                    <Link href={link.href} className="flex items-center gap-2 text-sm text-blue-100 group font-medium">
                      <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-[#e31837]"/> {link.label}
                    </Link>
                  </li>
                ))}
                <li className="pt-2 pb-3 border-b border-blue-800/50">
                  <Link href="/he-thong-cua-hang" className="inline-flex items-center gap-2 text-sm bg-[#e31837] text-white px-4 py-2.5 rounded-lg font-bold shadow-lg shadow-black/20">
                    <Store className="w-4 h-4"/> Hệ thống cửa hàng
                  </Link>
                </li>
                <li className="pt-2">
                  <span className="block text-blue-200 text-xs mb-2 font-medium">Kết nối với chúng tôi:</span>
                  <div className="flex gap-3" key={`m-socials-${isReady}`}>
                    {facebook && (
                      <Link href={facebook} target="_blank" className="p-2 bg-white/10 text-white rounded-full hover:bg-blue-600 transition-all">
                        <Facebook className="w-4 h-4"/>
                      </Link>
                    )}
                    {zalo && (
                      <Link href={zalo} target="_blank" className="p-2 bg-white/10 text-white rounded-full flex items-center justify-center font-bold text-[10px] w-8 h-8 hover:bg-blue-500 transition-all">
                        Zalo
                      </Link>
                    )}
                    {youtube && (
                      <Link href={youtube} target="_blank" className="p-2 bg-white/10 text-white rounded-full flex items-center justify-center w-8 h-8 hover:bg-[#e31837] transition-all">
                        <Youtube className="w-4 h-4"/>
                      </Link>
                    )}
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
