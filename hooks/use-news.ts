const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type Post = {
  id: string;
  title: string;
  slug: string;
  thumbnail: string;
  content: string;
  createdAt: string;
  status: string;
};

/**
 * 1. LẤY DANH SÁCH TIN TỨC (Theo tag 'tin-tuc')
 */
export async function getNews(): Promise<Post[]> {
  if (!API_URL) return [];
  try {
    // ĐÃ CẬP NHẬT: Khớp với @GetMapping("/posts/tag/{slug}") của bạn
    const url = `${API_URL}/public/posts/tag/tin-tuc`; 
    
    const res = await fetch(url, { 
      next: { revalidate: 60 },
      headers: {
        "ngrok-skip-browser-warning": "true",
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) return [];

    const textData = await res.text();
    if (!textData || textData.trim() === "") return []; 

    return JSON.parse(textData);
  } catch (e) {
    console.error("Lỗi fetch danh sách news:", e);
    return [];
  }
}

/**
 * 2. LẤY CHI TIẾT BÀI VIẾT
 */
export async function getPostDetail(slug: string): Promise<Post | null> {
  if (!API_URL || !slug) return null;
  try {
    // ĐÃ CẬP NHẬT: Khớp với @GetMapping("/posts/{slug}") của bạn
    const url = `${API_URL}/public/posts/${slug}`;
    
    const res = await fetch(url, { 
      cache: "no-store", 
      headers: {
        "ngrok-skip-browser-warning": "true",
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) return null;

    const textData = await res.text();
    if (!textData || textData.trim() === "") return null; 

    return JSON.parse(textData);
  } catch (e) {
    console.error(`Lỗi fetch chi tiết bài viết [${slug}]:`, e);
    return null;
  }
}