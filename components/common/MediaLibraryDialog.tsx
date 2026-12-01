"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  ImageOff,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface MediaItem {
  filename: string;
  url: string;
  size: number;
  updatedAt: string;
}

interface MediaPage {
  items: MediaItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

interface MediaLibraryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (url: string) => void;
}

const EMPTY_PAGE: MediaPage = {
  items: [],
  page: 0,
  size: 24,
  totalElements: 0,
  totalPages: 0,
};

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export default function MediaLibraryDialog({
  open,
  onOpenChange,
  onSelect,
}: MediaLibraryDialogProps) {
  const [mediaPage, setMediaPage] = useState<MediaPage>(EMPTY_PAGE);
  const [page, setPage] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadImages = useCallback(async () => {
    if (!open) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const query = new URLSearchParams({
        page: String(page),
        size: "24",
      });
      if (search) query.set("search", search);

      const response = await fetch(`${API_URL}/admin/media?${query.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? "Bạn không có quyền truy cập thư viện ảnh."
            : "Không thể tải thư viện ảnh."
        );
      }

      const data = (await response.json()) as MediaPage;
      setMediaPage(data);
    } catch (loadError) {
      const message = loadError instanceof Error
        ? loadError.message
        : "Không thể tải thư viện ảnh.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [open, page, search]);

  useEffect(() => {
    void loadImages();
  }, [loadImages]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(0);
    setSearch(searchInput.trim());
  };

  const handleSelect = (item: MediaItem) => {
    onSelect(item.url);
    onOpenChange(false);
    toast.success("Đã chèn ảnh từ thư viện");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[82vh] w-[calc(100vw-2rem)] max-w-6xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b bg-slate-50 px-6 py-4 pr-14">
          <DialogTitle className="flex items-center gap-2 text-blue-950">
            <FolderOpen className="h-5 w-5 text-blue-700" />
            Thư viện ảnh backend
          </DialogTitle>
          <DialogDescription>
            Chọn một ảnh đã tải lên để chèn vào vị trí hiện tại trong bài viết.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 border-b bg-white px-4 py-3 sm:px-6"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm theo tên file ảnh..."
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Tìm
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => void loadImages()}
            disabled={isLoading}
            aria-label="Tải lại thư viện ảnh"
            title="Tải lại"
          >
            <RefreshCw className={isLoading ? "animate-spin" : ""} />
          </Button>
        </form>

        <div className="min-h-0 overflow-y-auto bg-slate-100 p-4 sm:p-6">
          {isLoading ? (
            <div className="flex h-full min-h-60 flex-col items-center justify-center text-slate-500">
              <Loader2 className="mb-3 h-8 w-8 animate-spin text-blue-700" />
              <p className="text-sm font-medium">Đang đọc thư mục ảnh...</p>
            </div>
          ) : error ? (
            <div className="flex h-full min-h-60 flex-col items-center justify-center text-center">
              <ImageOff className="mb-3 h-10 w-10 text-red-400" />
              <p className="font-semibold text-slate-800">{error}</p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => void loadImages()}
              >
                Thử lại
              </Button>
            </div>
          ) : mediaPage.items.length === 0 ? (
            <div className="flex h-full min-h-60 flex-col items-center justify-center text-center text-slate-500">
              <FolderOpen className="mb-3 h-10 w-10 text-slate-300" />
              <p className="font-semibold text-slate-700">Chưa có ảnh phù hợp</p>
              <p className="mt-1 text-sm">Tải ảnh mới bằng nút ảnh trên thanh công cụ.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {mediaPage.items.map((item) => (
                <button
                  type="button"
                  key={item.filename}
                  onClick={() => handleSelect(item)}
                  className="group overflow-hidden rounded-lg border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  title={item.filename}
                >
                  <div className="aspect-square overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.filename}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 p-2.5">
                    <p className="truncate text-xs font-semibold text-slate-700">
                      {item.filename}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span>{formatFileSize(item.size)}</span>
                      <span>
                        {new Date(item.updatedAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t bg-white px-4 py-3 sm:px-6">
          <p className="text-sm text-slate-500">
            {mediaPage.totalElements} ảnh
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0 || isLoading}
              aria-label="Trang ảnh trước"
            >
              <ChevronLeft />
            </Button>
            <span className="min-w-24 text-center text-sm font-medium text-slate-600">
              Trang {mediaPage.totalPages === 0 ? 0 : page + 1}/{mediaPage.totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((current) => current + 1)}
              disabled={
                isLoading
                || mediaPage.totalPages === 0
                || page + 1 >= mediaPage.totalPages
              }
              aria-label="Trang ảnh sau"
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
