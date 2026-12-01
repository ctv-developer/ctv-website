// src/services/tag.service.ts

export type Post = {
  id: string;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  createdAt: string;
};

export type TagInfo = {
  id: string;
  name: string;
  slug: string;
  type?: 'POST' | 'STATIC';
};

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Cấu hình Header dùng chung cho Ngrok
const commonHeaders = {
  "ngrok-skip-browser-warning": "true",
  "Content-Type": "application/json"
};

export async function getTagBySlug(slug: string): Promise<TagInfo | null> {
  try {
    // Thêm commonHeaders vào đây
    const res = await fetch(`${BASE_URL}/public/tags?slug=${slug}`, { 
        cache: 'no-store',
        headers: commonHeaders 
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.length > 0 ? data[0] : null;
  } catch (e) {
    console.error("Error fetching tag:", e);
    return null;
  }
}

export async function getPostsBySlug(slug: string): Promise<Post[]> {
  try {
    // ĐÃ SỬA: Thêm /tag/ vào đường dẫn để khớp với PublicController.java
    const url = `${BASE_URL}/public/posts/tag/${slug}`;
    
    const res = await fetch(url, { 
        cache: 'no-store',
        headers: commonHeaders // Thêm header này để chạy được qua Ngrok
    });

    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    console.error("Error fetching posts:", e);
    return [];
  }
}