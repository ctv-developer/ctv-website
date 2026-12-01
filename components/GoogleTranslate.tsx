"use client";

import { useEffect, useState } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";

// Danh sách ngôn ngữ
const LANGUAGES = [
  { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'zh-CN', label: '中文 (Trung)', flag: '🇨🇳' },
  { code: 'ko', label: '한국어 (Hàn)', flag: '🇰🇷' },
];

export default function GoogleTranslate() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('vi');

  useEffect(() => {
    // 1. Cấu hình Google Translate
    (window as any).googleTranslateElementInit = () => {
      // @ts-ignore
      new (window as any).google.translate.TranslateElement(
        {
          pageLanguage: 'vi',
          includedLanguages: 'en,vi,zh-CN,ko',
          autoDisplay: false,
        },
        'google_translate_element'
      );
    };

    // 2. Nhúng Script chính
    const scriptId = 'google-translate-script';
    if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        document.body.appendChild(script);
    }

    // 3. Check Cookie ngôn ngữ
    const getCookie = (name: string) => {
        const v = document.cookie.match('(^|;) ?' + name + '=([^;]*)(;|$)');
        return v ? v[2] : null;
    };
    const savedLang = getCookie('googtrans');
    if (savedLang) {
        const langCode = savedLang.split('/').pop();
        if (langCode) setCurrentLang(langCode);
    }

    // --- 👇 PHẦN MỚI: XÓA CSS RÁC CỦA GOOGLE ---
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                // Kiểm tra nếu node là thẻ <link> hoặc <style>
                if (node instanceof HTMLElement) {
                    // Xóa file CSS 'el_main_css' khó chịu
                    if (node.tagName === 'LINK' && (node as HTMLLinkElement).href.includes('translate_http')) {
                        node.remove();
                    }
                    // Xóa style inline đẩy body xuống (top: 40px)
                    if (node.tagName === 'STYLE' && node.innerHTML.includes('body { top:')) {
                        node.remove();
                    }
                }
            });
        });
    });

    // Bắt đầu theo dõi thẻ <head> để diệt CSS ngay khi nó xuất hiện
    observer.observe(document.head, { childList: true, subtree: true });

    return () => observer.disconnect(); // Dọn dẹp khi unmount
  }, []);

  // ... (Phần logic handleLanguageChange và render giữ nguyên như cũ) ...
  const handleLanguageChange = (langCode: string) => {
    const select = document.querySelector('.goog-te-combo') as HTMLSelectElement;
    if (select) {
        select.value = langCode;
        select.dispatchEvent(new Event('change'));
        setCurrentLang(langCode);
        setIsOpen(false);
    }
  };

  return (
    <div className="relative ml-4 pl-4 border-l border-gray-200">
        <div id="google_translate_element" className="hidden"></div>

        <button 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium text-gray-700"
        >
            <Globe className="w-4 h-4 text-blue-600" />
            <span className="hidden md:inline">{LANGUAGES.find(l => l.code === currentLang)?.label || "Ngôn ngữ"}</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
            <>
                <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="py-1">
                        {LANGUAGES.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => handleLanguageChange(lang.code)}
                                className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-blue-50 transition-colors
                                    ${currentLang === lang.code ? 'text-blue-600 font-bold bg-blue-50/50' : 'text-gray-700'}
                                `}
                            >
                                <span className="flex items-center gap-2">
                                    <span className="text-base">{lang.flag}</span>
                                    {lang.label}
                                </span>
                                {currentLang === lang.code && <Check className="w-4 h-4" />}
                            </button>
                        ))}
                    </div>
                </div>
            </>
        )}
    </div>
  );
}