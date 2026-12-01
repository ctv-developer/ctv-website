"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { MapPin, Phone, MessageCircle, X, Send, Loader2, Mail } from "lucide-react";
import { useSiteConfig } from "@/hooks/use-site-config";

// Kiểu dữ liệu cho tin nhắn
type Message = {
  id: number;
  text: string;
  sender: 'user' | 'bot';
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const Facebook = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
export default function FloatingContact() {
  const { config, isLoading: configLoading } = useSiteConfig();
  const [isOpen, setIsOpen] = useState(false);
  
  // 👉 CÁC STATE DÀNH RIÊNG CHO CHATBOT
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "Chào bạn! Mình là Trợ lý AI. Mình có thể giúp gì cho bạn hôm nay?", sender: 'bot' }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Tạo một Session ID ngẫu nhiên cho mỗi khách hàng khi họ mở web
  useEffect(() => {
    setSessionId(Math.random().toString(36).substring(2, 15));
  }, []);

  // Tự động cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (configLoading || !config) return null;
  const contactEmails = config.emails?.length ? config.emails : [config.email].filter(Boolean);
  const primaryEmail = contactEmails[0];

  const toggleMenu = () => {
      setIsOpen(!isOpen);
      if (isChatOpen) setIsChatOpen(false); // Tắt chat nếu đóng menu
  };

  // 👉 HÀM GỬI TIN NHẮN XUỐNG JAVA BACKEND
  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue("");
    
    // 1. Thêm tin nhắn của User vào màn hình
    setMessages(prev => [...prev, { id: Date.now(), text: userText, sender: 'user' }]);
    setIsTyping(true);

    try {
      const response = await fetch(`${API_URL}/public/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            message: userText, 
            sessionId: sessionId 
        })
      });

      if (!response.ok) throw new Error("Lỗi mạng");

      const data = await response.json();
      
      // 3. Thêm câu trả lời của Bot vào màn hình
      setMessages(prev => [...prev, { id: Date.now(), text: data.reply, sender: 'bot' }]);
    } catch (error) {
      // Nếu Java sập hoặc chưa bật, báo lỗi cho khách
      setMessages(prev => [...prev, { id: Date.now(), text: "Xin lỗi, hệ thống đang bảo trì. Vui lòng thử lại sau!", sender: 'bot' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-3 group/main font-sans">
      
      {isChatOpen && (
        <div className="absolute bottom-[70px] right-0 w-[350px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300 z-50">
          
          {/* Header Chat */}
          <div className="bg-blue-600 p-4 flex items-center justify-between text-white shadow-md">
             <div className="flex items-center gap-2">
                 <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                      <img 
                        src="/logoctv.jpg" 
                        alt="Bot Avatar" 
                        className="w-8 h-8 rounded-full object-cover shadow-sm" 
                      />
                 </div>
                 <div>
                    <h3 className="font-bold text-sm">Trợ lý AI</h3>
                    <p className="text-[10px] text-blue-100 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span> Đang hoạt động
                    </p>
                 </div>
             </div>
             <div className="flex items-center gap-1">
               {primaryEmail && (
                 <a
                   href={`mailto:${primaryEmail}`}
                   className="text-white hover:bg-blue-700 p-2 rounded-full transition-colors"
                   title={`Gửi email: ${primaryEmail}`}
                   aria-label="Gửi email"
                 >
                   <Mail className="w-4 h-4" />
                 </a>
               )}
               <button onClick={() => setIsChatOpen(false)} className="text-white hover:bg-blue-700 p-1 rounded-full transition-colors">
                  <X className="w-5 h-5" />
               </button>
             </div>
          </div>

          {/* Body Chat (Nơi chứa tin nhắn) */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3">
             {messages.map((msg) => (
                <div key={msg.id} className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                   {msg.sender === 'bot' && (
                     <img 
                       src="/logoctv.jpg" 
                       alt="Bot Avatar" 
                       className="w-8 h-8 rounded-full object-cover shadow-sm mr-2 shrink-0" 
                     />
                   )}
                   
                   <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${
                      msg.sender === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-sm' 
                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm shadow-sm'
                   }`}>
                      {msg.text}
                   </div>
                </div>
             ))}

             {/* Hiệu ứng Bot đang gõ chữ */}
             {isTyping && (
                 <div className="flex w-full justify-start items-end">
                     <img 
                       src="/logoctv.jpg" 
                       alt="Bot Avatar" 
                       className="w-8 h-8 rounded-full object-cover shadow-sm mr-2 shrink-0" 
                     />
                    <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1">
                       <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                       <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                       <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                    </div>
                 </div>
             )}
             <div ref={messagesEndRef} />
          </div>

          {/* Footer Chat (Ô nhập tin nhắn) */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
              <input 
                 type="text" 
                 value={inputValue}
                 onChange={(e) => setInputValue(e.target.value)}
                 placeholder="Hỏi giá xăng hôm nay..." 
                 className="flex-1 bg-gray-100 text-sm rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                 disabled={isTyping}
              />
              <button 
                 type="submit" 
                 disabled={!inputValue.trim() || isTyping}
                 className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors shrink-0"
              >
                  {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-[-2px]" />}
              </button>
          </form>
        </div>
      )}


      {/* ========================================================== */}
      {/* MENU CON (Zalo, FB, AI...) */}
      {/* ========================================================== */}
      <div
        className={`flex flex-col gap-3 transition-all duration-300 ease-in-out ${
          isOpen
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 translate-y-10 invisible h-0"
        }`}
      >
        {/* 1. Nút AI Chat - Tĩnh, không hiệu ứng */}
        <button
          onClick={() => { setIsChatOpen(true); setIsOpen(false); }}
          className="group relative flex items-center justify-center w-12 h-12 bg-transparent rounded-full shadow-lg"
          title="Chat Bot AI"
        >
          <img 
            src="/logoctv.jpg" 
            alt="Bot Avatar" 
            className="w-full h-full rounded-full object-cover shadow-sm" 
          />
          <span className="absolute right-full mr-3 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
            Trợ lý AI
          </span>
        </button>

        {/* 2. Nút Zalo */}
        {config.zalo && config.zalo !== "#" && (
          <Link
            href={config.zalo}
            target="_blank"
            className="group relative flex items-center justify-center w-12 h-12 bg-blue-500 rounded-full shadow-lg hover:scale-110 transition-transform duration-300 ring-2 ring-white"
            title="Chat Zalo"
          >
            <img src="https://upload.wikimedia.org/wikipedia/commons/9/91/Icon_of_Zalo.svg" alt="Zalo" className="w-7 h-7" />
            <span className="absolute right-full mr-3 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
              Chat Zalo
            </span>
          </Link>
        )}

        {/* 3. Nút Facebook */}
        {config.facebook && config.facebook !== "#" && (
          <Link
            href={config.facebook}
            target="_blank"
            className="group relative flex items-center justify-center w-12 h-12 bg-[#1877F2] rounded-full shadow-lg hover:scale-110 transition-transform duration-300 ring-2 ring-white"
            title="Facebook"
          >
            <Facebook className="text-white w-6 h-6" />
            <span className="absolute right-full mr-3 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
              Fanpage
            </span>
          </Link>
        )}

        {/* 4. Nút Map */}
        {config.map && config.map !== "#" && (
          <Link
            href={config.map}
            target="_blank"
            className="group relative flex items-center justify-center w-12 h-12 bg-red-500 rounded-full shadow-lg hover:scale-110 transition-transform duration-300 ring-2 ring-white"
            title="Chỉ đường"
          >
            <MapPin className="text-white w-6 h-6" />
            <span className="absolute right-full mr-3 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
              Chỉ đường
            </span>
          </Link>
        )}

        {/* 5. Nút Email */}
        {primaryEmail && (
          <Link
            href={`mailto:${primaryEmail}`}
            className="group relative flex items-center justify-center w-12 h-12 bg-amber-500 rounded-full shadow-lg hover:scale-110 transition-transform duration-300 ring-2 ring-white"
            title="Gửi email"
          >
            <Mail className="text-white w-6 h-6" />
            <span className="absolute right-full mr-3 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
              {primaryEmail}
            </span>
          </Link>
        )}

        {/* 6. Nút Phone */}
        {config.phone && (
          <Link
            href={`tel:${config.phone}`}
            className="group relative flex items-center justify-center w-12 h-12 bg-green-600 rounded-full shadow-lg hover:scale-110 transition-transform duration-300 ring-2 ring-white"
            title="Gọi ngay"
          >
            <Phone className="text-white w-6 h-6" />
            <span className="absolute right-full mr-3 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
              {config.phone}
            </span>
          </Link>
        )}
      </div>

      {/* ========================================================== */}
      {/* NÚT CHÍNH (Nút bấm tròn bự nhất) */}
      {/* ========================================================== */}
      <button
        onClick={toggleMenu}
        className={`relative flex items-center justify-center w-14 h-14 rounded-full shadow-xl focus:outline-none transition-all duration-300 ring-4 ring-blue-100 z-50 ${
          isOpen || isChatOpen ? "bg-gray-600 rotate-90" : "bg-blue-600 animate-bounce-slow"
        }`}
        aria-label="Liên hệ"
      >
        {isOpen || isChatOpen ? (
          <X className="text-white w-8 h-8 -rotate-90 transition-transform" />
        ) : (
          <MessageCircle className="text-white w-8 h-8" />
        )}
      </button>

    </div>
  );
}
