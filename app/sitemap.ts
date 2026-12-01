import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://intend-measurement-quote-denied.trycloudflare.com/api";
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ctvco.com.vn';

  // Khai báo các mảng rỗng để hứng dữ liệu động
  let posts: any[] = [];
  let tagsTree: any[] = [];
  let recruitments: any[] = []; 

  try {
    const [resPosts, resTags, resRecruits] = await Promise.all([
      fetch(`${API_URL}/public/posts/all`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/public/navbar-tags`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/public/recruitments`, { next: { revalidate: 3600 } })
    ]);

    if (resPosts.ok) posts = await resPosts.json();
    if (resTags.ok) tagsTree = await resTags.json();
    if (resRecruits.ok) recruitments = await resRecruits.json();
  } catch (error) {
    console.error("Lỗi lấy data sitemap:", error);
  }
  const dynamicPostUrls: MetadataRoute.Sitemap = posts
    .filter((post: any) => post.status === 'publish')
    .map((post: any) => ({
      url: `${SITE_URL}/tin-tuc/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.createdAt),
      changeFrequency: 'daily',
      priority: 0.8,
    }));
  const dynamicTagUrls: MetadataRoute.Sitemap = [];
  tagsTree.forEach((tag: any) => {
    dynamicTagUrls.push({
      url: `${SITE_URL}/${tag.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    });
    
    if (tag.children && tag.children.length > 0) {
      tag.children.forEach((child: any) => {
        dynamicTagUrls.push({
          url: `${SITE_URL}/${child.slug}`, 
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      });
    }
  });

  const dynamicRecruitUrls: MetadataRoute.Sitemap = recruitments
    // Nếu API tuyển dụng có field status thì bật dòng filter dưới lên:
     .filter((job: any) => job.status === 'publish' || job.status === 'ACTIVE') 
    .map((job: any) => ({
      url: `${SITE_URL}/tuyen-dung/${job.slug}`,
      lastModified: new Date(job.updatedAt || job.createdAt || new Date()),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  // 4. Toàn bộ danh sách TRANG TĨNH cốt lõi
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}`,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/tin-tuc`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/tuyen-dung`, // Trang chủ tuyển dụng
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/linh-vuc-hoat-dong`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/gioi-thieu-chung`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/he-thong-cua-hang`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  // 👉 GỘP TẤT CẢ LẠI: Tĩnh + Chuyên Mục + Tin Tức + Tuyển Dụng
  return [...staticUrls, ...dynamicTagUrls, ...dynamicPostUrls, ...dynamicRecruitUrls];
}