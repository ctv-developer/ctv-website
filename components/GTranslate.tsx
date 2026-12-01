"use client";

import { useEffect, useState, useRef } from "react";
import { ChevronDown } from "lucide-react";

// Khai báo type để TypeScript không báo lỗi window.gtranslateSettings
declare global {
  interface Window {
    gtranslateSettings?: Record<string, unknown>;
  }
}

const LANGUAGES = [
  { code: "vi", name: "Tiếng Việt", flag: "vn" },
  { code: "en", name: "English", flag: "us" },
  { code: "zh-CN", name: "中文", flag: "cn" },
  { code: "ko", name: "한국어", flag: "kr" },
  { code: "ru", name: "Русский", flag: "ru" },
  { code: "de", name: "Deutsch", flag: "de" },
];

// 👉 HÀM HELPER NGOÀI COMPONENT: Giúp React Compiler không báo lỗi "Modifying a variable outside component"
const setLanguageCookie = (langCode: string) => {
  if (typeof window !== "undefined") {
    document.cookie = `googtrans=/auto/${langCode}; path=/; domain=${window.location.hostname}`;
    document.cookie = `googtrans=/auto/${langCode}; path=/;`;
  }
};

export default function LanguageSwitcher() {
  const [currentLang, setCurrentLang] = useState("vi");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cookies = document.cookie.split(";");
    const langCookie = cookies.find((c) => c.trim().startsWith("googtrans="));
    if (langCookie) {
      const lang = langCookie.split("=")[1].split("/")[2];
      setCurrentLang(lang || "vi");
    }

    // 👉 Đã thay thế @ts-ignore bằng khai báo interface chuẩn ở trên
    window.gtranslateSettings = {
      default_language: "vi",
      native_language_names: true,
      languages: ["vi", "en", "zh-CN", "ko", "ru", "de"],
      wrapper_selector: ".gtranslate_wrapper",
    };

    const scriptId = "gtranslate-script";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://cdn.gtranslate.net/widgets/latest/float.js";
      script.defer = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const changeLanguage = (langCode: string) => {
    setLanguageCookie(langCode); // Gọi hàm ngoài component
    setCurrentLang(langCode);
    setIsOpen(false);
    window.location.reload();
  };

  const activeLang = LANGUAGES.find((lang) => lang.code === currentLang) || LANGUAGES[0];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 shadow-sm"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://flagcdn.com/w40/${activeLang.flag}.png`}
          alt={activeLang.name}
          className="w-5 h-5 rounded-full object-cover shadow-sm border border-gray-100"
        />
        <span className="text-sm font-medium">{activeLang.name}</span>
        <ChevronDown
          className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-50">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => changeLanguage(lang.code)}
              className={`flex items-center gap-3 w-full px-4 py-2.5 text-sm text-left transition-colors hover:bg-gray-50 ${
                currentLang === lang.code
                  ? "bg-blue-50/50 text-blue-600 font-medium"
                  : "text-gray-700"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://flagcdn.com/w40/${lang.flag}.png`}
                alt={lang.name}
                className="w-5 h-5 rounded-full object-cover shadow-sm border border-gray-100"
              />
              {lang.name}
            </button>
          ))}
        </div>
      )}

      <div className="gtranslate_wrapper hidden"></div>
    </div>
  );
}