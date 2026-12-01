"use client";

import { useRef, useState, type ReactNode } from "react";
import { FolderOpen, ImagePlus, MonitorUp } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import MediaLibraryDialog from "@/components/common/MediaLibraryDialog";

interface ImageSourcePickerProps {
  children: (open: () => void) => ReactNode;
  onFileSelected: (file: File) => void | Promise<void>;
  onLibrarySelected: (url: string) => void;
  disabled?: boolean;
  title?: string;
}

export default function ImageSourcePicker({
  children,
  onFileSelected,
  onLibrarySelected,
  disabled = false,
  title = "Chọn nguồn ảnh",
}: ImageSourcePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSourceOpen, setIsSourceOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  const open = () => {
    if (!disabled) setIsSourceOpen(true);
  };

  const openComputer = () => {
    setIsSourceOpen(false);
    window.setTimeout(() => fileInputRef.current?.click(), 0);
  };

  const openLibrary = () => {
    setIsSourceOpen(false);
    setIsLibraryOpen(true);
  };

  return (
    <>
      {children(open)}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) await onFileSelected(file);
        }}
      />

      <Dialog open={isSourceOpen} onOpenChange={setIsSourceOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImagePlus className="h-5 w-5 text-blue-600" />
              {title}
            </DialogTitle>
            <DialogDescription>
              Tải ảnh mới từ máy hoặc dùng lại ảnh đã có trên website.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={openComputer}
              className="group rounded-xl border-2 border-gray-200 p-5 text-left transition hover:border-green-400 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700 transition group-hover:bg-green-200">
                <MonitorUp className="h-5 w-5" />
              </span>
              <span className="block font-semibold text-gray-900">Từ máy</span>
              <span className="mt-1 block text-sm text-gray-500">Chọn và tải lên một ảnh mới</span>
            </button>

            <button
              type="button"
              onClick={openLibrary}
              className="group rounded-xl border-2 border-gray-200 p-5 text-left transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700 transition group-hover:bg-blue-200">
                <FolderOpen className="h-5 w-5" />
              </span>
              <span className="block font-semibold text-gray-900">Thư viện web</span>
              <span className="mt-1 block text-sm text-gray-500">Dùng ảnh đã tải lên website</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <MediaLibraryDialog
        open={isLibraryOpen}
        onOpenChange={setIsLibraryOpen}
        onSelect={(url) => {
          onLibrarySelected(url);
          setIsLibraryOpen(false);
        }}
      />
    </>
  );
}
