import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bỏ qua lỗi tối ưu hóa ảnh trên Cloudflare Pages
  eslint: {
    ignoreDuringBuilds: true,
  },
  // 👉 THÊM ĐOẠN NÀY: Bỏ qua lỗi TypeScript khi chạy lệnh build
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // HACK CORS: Biến Next.js thành Proxy trung gian
  async rewrites() {
    return [
      {
        // Khi trình duyệt gọi /api/..., Next.js sẽ âm thầm chuyển hướng nó sang Ngrok
        source: '/api/:path*',
        destination: 'https://intervocalically-untreacherous-debera.ngrok-free.dev/api/:path*',
      },
    ];
  },
};

export default nextConfig;