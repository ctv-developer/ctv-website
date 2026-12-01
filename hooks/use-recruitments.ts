"use client";

import { useState, useEffect } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type Recruitment = {
  id: string;
  title: string;
  slug: string;
  salary: string;
  location: string;
  deadline: string;
  content: string;
  status: string;
};

export function useRecruitments() {
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!API_URL) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    fetch(`${API_URL}/public/recruitments`, {
      signal: controller.signal,
      headers: {
        "ngrok-skip-browser-warning": "true",
        "Content-Type": "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Lỗi: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setRecruitments(data);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
       
          console.error("Recruitment data source unavailable.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return { recruitments, loading };
}