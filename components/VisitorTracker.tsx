"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function VisitorTracker() {
  const tracked = useRef(false);
  const pathname = usePathname();

  useEffect(() => {
    // 1. Chặn đếm người vào trang Admin/Login
    if (pathname && (pathname.startsWith('/admin') || pathname.startsWith('/login'))) {
      return; 
    }

    const hasTrackedSession = sessionStorage.getItem("ctv_has_tracked");

    if (!tracked.current && !hasTrackedSession) {
      fetch(`${API_URL}/public/track`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true"
        }
      })
      .then(res => {
        if (res.ok) {
    
          sessionStorage.setItem("ctv_has_tracked", "true");
        }
      })
      .catch(err => console.error("Tracking error:", err));
      
      tracked.current = true;
    }
  }, [pathname]);

  return null;
}