import Link from "next/link";
import Image from "next/image";

interface PostProps {
  post: {
    id: string;
    title: string;
    slug: string;
    summary: string;
    thumbnail?: string; // Ảnh đại diện (nếu có)
    createdAt: string;
  };
}

export default function PostCard({ post }: PostProps) {
  return (
    <div className="bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col h-full">
      {/* 1. Ảnh Thumbnail */}
      <div className="relative h-48 w-full bg-gray-200">
        {post.thumbnail ? (
          <img 
            src={post.thumbnail} 
            alt={post.title} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
             Running News
          </div>
        )}
      </div>

      {/* 2. Nội dung tóm tắt */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="text-xs text-gray-500 mb-2">
            {new Date(post.createdAt).toLocaleDateString("vi-VN")}
        </div>
        
        <Link href={`/post/${post.slug}`} className="hover:text-blue-600">
            <h3 className="text-lg font-bold mb-2 line-clamp-2">{post.title}</h3>
        </Link>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-grow">
            {post.summary}
        </p>

        <Link 
            href={`/post/${post.slug}`}
            className="text-blue-600 text-sm font-semibold hover:underline mt-auto"
        >
            Đọc tiếp →
        </Link>
      </div>
    </div>
  );
}