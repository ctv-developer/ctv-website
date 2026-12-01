"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { 
  ChevronDown, 
  Menu, 
  X
} from "lucide-react";
import GTranslate from "@/components/GTranslate";
import SimplePriceTable, { FuelPrice } from "@/components/common/PriceTable";

type Tag = {
  id: string;
  name: string;
  slug: string;
  type?: 'POST' | 'STATIC' | 'LINK';
  children?: Tag[]; 
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Navbar() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [fuelPrices, setFuelPrices] = useState<FuelPrice[]>([]);
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileFuelOpen, setIsMobileFuelOpen] = useState(false); 
  const [expandedMobileItem, setExpandedMobileItem] = useState<string | null>(null);

  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const resetTimer = () => {
      setIsVisible(true); 
      clearTimeout(timeout);
      
      timeout = setTimeout(() => {
        setIsVisible(false);
      }, 3000);
    };

    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("scroll", resetTimer);
    window.addEventListener("keydown", resetTimer);
    window.addEventListener("touchstart", resetTimer);

    resetTimer();

    return () => {
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("scroll", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("touchstart", resetTimer);
      clearTimeout(timeout);
    };
  }, []);

useEffect(() => {
    if (!API_URL) return;

    const fetchOptions: RequestInit = {
      // 👉 THÊM DÒNG NÀY ĐỂ TẮT CACHE (Bắt buộc phải có)
      cache: "no-store", 
      headers: {
        "ngrok-skip-browser-warning": "true",
        "Content-Type": "application/json",
        // 👉 Thêm 2 dòng này để chống cache triệt để trên mọi trình duyệt
        "Cache-Control": "no-cache", 
        "Pragma": "no-cache"
      }
    };

    fetch(`${API_URL}/public/navbar-tags`, fetchOptions)
      .then((res) => res.json())
      .then(setTags)
      .catch(() => console.error("Navbar tags unavailable."));

    fetch(`${API_URL}/public/prices`, fetchOptions)
      .then((res) => res.json())
      .then(setFuelPrices)
      .catch(() => console.error("Fuel prices unavailable."));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobileItem = (id: string) => {
    setExpandedMobileItem(expandedMobileItem === id ? null : id);
  };

  const isNavbarActive = isScrolled || isHovered || isMobileMenuOpen || isMobileFuelOpen;
  
  const shouldShowNavbar = isVisible || isHovered || isMobileMenuOpen || isMobileFuelOpen;

  const renderNavParentItem = (tag: Tag, className: string, onClick?: () => void) => {
    if (tag.type === 'LINK') {
      return (
        <a href={tag.slug} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
          {tag.name}
          {tag.children && tag.children.length > 0 && (
            <ChevronDown className="w-4 h-4 mt-0.5 transition-transform duration-200 group-hover:rotate-180 flex-shrink-0" />
          )}
        </a>
      );
    }
    return (
      <Link href={`/${tag.slug}`} className={className} onClick={onClick}>
        {tag.name}
        {tag.children && tag.children.length > 0 && (
          <ChevronDown className="w-4 h-4 mt-0.5 transition-transform duration-200 group-hover:rotate-180 flex-shrink-0" />
        )}
      </Link>
    );
  };

  const renderNavChildItem = (child: Tag, className: string, onClick?: () => void) => {
    if (child.type === 'LINK') {
      return (
        <a key={child.id} href={child.slug} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
          {child.name}
        </a>
      );
    }
    return (
      <Link key={child.id} href={`/${child.slug}`} className={className} onClick={onClick}>
        {child.name}
      </Link>
    );
  };

  return (
    <>
      <nav 
    
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-700 ease-in-out
          ${shouldShowNavbar ? "translate-y-0 opacity-100" : "translate-y-0 opacity-100 xl:-translate-y-full xl:opacity-0"} 
          ${isNavbarActive ? "bg-white shadow-md" : "bg-white shadow-sm xl:bg-transparent xl:shadow-none"} 
        `}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="max-w-[1400px] mx-auto px-4 flex justify-between items-center h-20 relative">
          
          {/* LOGO */}
          <Link href="/" className="flex-shrink-0 mr-2 xl:mr-8">
            <Image 
              src="/logo-17.png" 
              alt="Logo" 
              width={90} 
              height={90} 
              priority
              className="object-contain transition-all duration-300" 
            />
          </Link>

          {/* GIAO DIỆN DESKTOP (Ẩn trên iPad) */}
          <div className="hidden xl:flex items-center gap-3 xl:gap-8 h-full">
            <Link 
              href="/" 
              className={`text-sm xl:text-base font-bold whitespace-nowrap transition-colors ${isNavbarActive ? "text-gray-800 hover:text-blue-600" : "text-white hover:text-gray-200"}`}
            >
              Trang chủ
            </Link>

            {tags.map((tag) => (
              <div key={tag.id} className="relative group h-full flex items-center">
                
                {renderNavParentItem(
                  tag, 
                  `flex items-center gap-1 text-sm xl:text-base font-bold py-6 whitespace-nowrap transition-colors ${isNavbarActive ? "text-gray-800 hover:text-blue-600" : "text-white hover:text-gray-200"}`
                )}
                
                {tag.children && tag.children.length > 0 && (
                  <div className="absolute top-full left-0 min-w-[220px] bg-white shadow-xl rounded-b-lg border-t-2 border-blue-600 invisible opacity-0 translate-y-4 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out z-50 overflow-hidden">
                    <div className="py-2">
                      {tag.children.map((child) => (
                        renderNavChildItem(child, "block px-5 py-3 text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-600 hover:pl-7 transition-all border-b border-gray-50 whitespace-nowrap last:border-0")
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            <div className={`relative group h-full flex items-center ml-2 pl-3 xl:ml-4 xl:pl-6 border-l ${isNavbarActive ? "border-gray-200" : "border-white/30"}`}>
               <Link 
                 href="/" 
                 className="flex items-center cursor-pointer text-sm xl:text-base whitespace-nowrap font-bold text-red-600 hover:text-red-700 bg-white border border-red-200 hover:border-red-300 hover:shadow-sm px-3 py-1.5 xl:px-4 xl:py-2 rounded-full transition-all"
               >
                 Giá bán lẻ
                 <ChevronDown className="ml-1 w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:rotate-180" />
               </Link>

               <div className="absolute right-0 top-full mt-0 invisible opacity-0 scale-95 origin-top-right group-hover:visible group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 bg-white shadow-2xl rounded-xl w-[450px] z-50 overflow-hidden border-t-4 border-t-red-600">
                 <SimplePriceTable fuelPrices={fuelPrices} />
               </div>
            </div>
            
            <div className="flex-shrink-0">
               <GTranslate />
            </div>
          </div>

          {/* GIAO DIỆN MOBILE & IPAD */}
          <div className="xl:hidden flex items-center gap-2">
            <button 
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-bold transition-all shadow-sm border
                ${isMobileFuelOpen 
                  ? 'bg-red-50 text-red-600 border-red-300' 
                  : 'bg-white text-red-600 border-red-200 hover:bg-red-50'}
              `}
              onClick={() => {
                setIsMobileFuelOpen(!isMobileFuelOpen);
                setIsMobileMenuOpen(false);
              }}
            >
              <span className="whitespace-nowrap">Giá bán lẻ</span>
            </button>

            <button 
              className={`p-1.5 rounded-lg transition-colors border ${
                isMobileMenuOpen 
                  ? 'bg-gray-100 border-gray-300 text-gray-700' 
                  : isNavbarActive 
                    ? 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50' 
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 xl:bg-transparent xl:text-white xl:border-white/50 xl:hover:bg-white/20'
              }`} 
              onClick={() => {
                setIsMobileMenuOpen(true);
                setIsMobileFuelOpen(false); 
              }}
            >
              <Menu className="w-7 h-7" />
            </button>
          </div>
        </div>
      </nav>

      {/* OVERLAY TỐI NỀN */}
      <div className={`fixed inset-0 bg-black/60 z-[110] transition-opacity duration-300 xl:hidden backdrop-blur-sm
        ${isMobileMenuOpen || isMobileFuelOpen ? "opacity-100 visible" : "opacity-0 invisible"}`} 
        onClick={() => {
          setIsMobileMenuOpen(false);
          setIsMobileFuelOpen(false);
        }} 
      />

      {/* MOBILE FUEL TABLE */}
      <div className={`xl:hidden fixed top-[80px] left-2 right-2 bg-white shadow-2xl rounded-2xl z-[120] border-t-4 border-t-red-600 overflow-hidden transition-all duration-300 transform origin-top ${isMobileFuelOpen ? 'scale-y-100 opacity-100 visible' : 'scale-y-0 opacity-0 invisible'}`}>
        <div className="flex justify-between items-center p-3 border-b bg-red-50/50">
          <span className="font-bold text-red-600 flex items-center gap-2 uppercase tracking-wide text-sm pl-1">
            Bảng Giá Bán Lẻ
          </span>
          <button onClick={() => setIsMobileFuelOpen(false)} className="text-gray-500 hover:text-red-500 p-1 bg-white rounded-full shadow-sm border border-gray-100">
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="overflow-x-auto bg-white">
          <div className="min-w-[320px]">
            <SimplePriceTable 
              fuelPrices={fuelPrices} 
              onLinkClick={() => setIsMobileFuelOpen(false)} 
            />
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div className={`fixed top-0 right-0 h-full w-[85%] max-w-[320px] bg-white z-[120] shadow-2xl transform transition-transform duration-300 ease-out xl:hidden flex flex-col ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex justify-between items-center p-5 border-b bg-gray-50/50">
          <button onClick={() => setIsMobileMenuOpen(false)} className="p-1.5 bg-white border shadow-sm hover:bg-gray-50 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-2">
          <Link href="/" className="block px-4 py-3.5 font-bold text-gray-800 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
            Trang chủ
          </Link>

          {tags.map((tag) => (
            <div key={tag.id} className="space-y-1">
              {tag.children && tag.children.length > 0 ? (
                <div className="flex items-stretch rounded-xl hover:bg-blue-50 transition-colors group">
                  {renderNavParentItem(
                    tag,
                    "flex-1 px-4 py-3.5 font-bold text-gray-800 group-hover:text-blue-600 flex items-center",
                    () => setIsMobileMenuOpen(false)
                  )}

                  <button 
                    className="px-5 py-3.5 flex items-center justify-center cursor-pointer text-gray-400 group-hover:text-blue-600"
                    onClick={() => toggleMobileItem(tag.id)}
                    aria-label={`Mở rộng ${tag.name}`}
                  >
                    <ChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${expandedMobileItem === tag.id ? 'rotate-180 text-blue-600' : ''}`} />
                  </button>
                </div>
              ) : (
                renderNavParentItem(
                  tag,
                  "block px-4 py-3.5 font-bold text-gray-800 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors",
                  () => setIsMobileMenuOpen(false)
                )
              )}
              
              <div className={`grid transition-all duration-300 ease-in-out ${expandedMobileItem === tag.id ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  {tag.children && tag.children.length > 0 && (
                    <div className="bg-gray-50/80 rounded-xl mx-2 mb-2 p-1 border border-gray-100 mt-1">
                      {tag.children.map(child => (
                        renderNavChildItem(
                          child,
                          "block px-6 py-3 text-sm text-gray-600 hover:text-blue-700 hover:bg-blue-50/50 font-semibold rounded-lg transition-colors",
                          () => setIsMobileMenuOpen(false)
                        )
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          ))}

          <div className="p-4 mt-6 border-t border-gray-100 flex justify-center">
             <GTranslate />
          </div>
        </div>
      </div>
    </>
  );
}