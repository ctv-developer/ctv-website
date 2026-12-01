"use client";

import { useRef, useCallback, useEffect, type ReactNode } from "react";
import { useEditor, EditorContent, type Editor as TiptapEditor } from '@tiptap/react';
import type { EditorView } from '@tiptap/pm/view';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import FontFamily from '@tiptap/extension-font-family';
import { Extension } from '@tiptap/core'; 

// Thư viện Table của Tiptap
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';

import { 
  Bold, Italic, List, ListOrdered, 
  Heading1, Heading2, Undo, Redo, 
  ImageIcon, Link as LinkIcon, Loader2,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Type, X, Baseline,
Table as TableIcon, ArrowUpFromLine, ArrowDownFromLine, ArrowLeftFromLine, ArrowRightFromLine, Trash2, Combine,
Underline
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCloudinaryUpload } from "@/hooks/use-cloudinary-upload";
import ImageSourcePicker from "@/components/common/ImageSourcePicker";

// ==========================================
// 🚀 TỰ VIẾT EXTENSION ĐỔI KÍCH CỠ CHỮ
// ==========================================
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (size: string) => ReturnType;
      unsetFontSize: () => ReturnType;
    }
  }
}

const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() { return { types: ['textStyle'] } },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize || null,
            renderHTML: attributes => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ]
  },
  addCommands() {
    return {
      setFontSize: fontSize => ({ chain }) => chain().setMark('textStyle', { fontSize }).run(),
      unsetFontSize: () => ({ chain }) => chain().setMark('textStyle', { fontSize: null }).run(),
    }
  },
});
// ==========================================

// --- THANH CÔNG CỤ (TOOLBAR) ---
const MenuBar = ({
  editor,
  imagePicker,
}: {
  editor: TiptapEditor;
  imagePicker: ReactNode;
}) => {
  if (!editor) return null;

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Nhập đường dẫn URL:', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  return (
    <div className="border-b bg-white p-2 flex flex-wrap items-center gap-1 rounded-t-md shadow-sm shrink-0 relative z-20">
      
      {/* Chọn Size Chữ */}
      <div className="flex items-center bg-white border border-gray-200 rounded-md overflow-hidden hover:border-blue-400 transition-colors h-8">
        <div className="px-2 text-gray-500 bg-gray-50 border-r border-gray-200 h-full flex items-center" title="Kích cỡ chữ">
          <Baseline className="w-3.5 h-3.5" />
        </div>
        <select
          onChange={(e) => editor.chain().focus().setFontSize(e.target.value).run()}
          value={editor.getAttributes('textStyle').fontSize || ''}
          className="text-xs bg-transparent border-none outline-none px-2 h-full cursor-pointer w-[70px] font-medium text-gray-700"
        >
          <option value="">Cỡ</option>
          <option value="12px">12px</option>
          <option value="14px">14px</option>
          <option value="16px">16px</option>
          <option value="18px">18px</option>
          <option value="20px">20px</option>
          <option value="24px">24px</option>
          <option value="30px">30px</option>
          <option value="36px">36px</option>
        </select>
      </div>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* Font chữ */}
      <div className="flex items-center bg-white border border-gray-200 rounded-md overflow-hidden hover:border-blue-400 transition-colors h-8">
        <div className="px-2 text-gray-500 bg-gray-50 border-r border-gray-200 h-full flex items-center">
          <Type className="w-3.5 h-3.5" />
        </div>
        <select
          onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
          value={editor.getAttributes('textStyle').fontFamily || ''}
          className="text-xs bg-transparent border-none outline-none px-2 h-full cursor-pointer min-w-[120px] font-medium text-gray-700"
        >
          <option value="">Font mặc định</option>
          <option value="Arial">Arial</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Courier New">Courier New</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
        </select>
      </div>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* Tiêu đề */}
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={editor.isActive('heading', { level: 2 }) ? 'bg-blue-200 text-blue-800' : ''} title="Tiêu đề lớn">
        <Heading1 className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={editor.isActive('heading', { level: 3 }) ? 'bg-blue-200 text-blue-800' : ''} title="Tiêu đề vừa">
        <Heading2 className="w-4 h-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'bg-blue-200 text-blue-800' : ''} title="In đậm">
        <Bold className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'bg-blue-200 text-blue-800' : ''} title="In nghiêng">
        <Italic className="w-4 h-4" />
      </Button>
       <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleUnderline().run()} className={editor.isActive('underline') ? 'bg-blue-200 text-blue-800' : ''} title="Gạch chân">
        <Underline className="w-4 h-4" />
      </Button>

      {/* Bảng màu */}
      <div className="flex items-center ml-1" title="Chọn màu chữ">
        <div className="relative w-7 h-7 rounded overflow-hidden border border-gray-300 shadow-sm cursor-pointer hover:ring-2 ring-blue-300 transition-all">
          <input
            type="color"
            onInput={(event) => editor.chain().focus().setColor(event.currentTarget.value).run()}
            value={editor.getAttributes('textStyle').color || '#000000'}
            className="absolute -top-2 -left-2 w-12 h-12 cursor-pointer"
          />
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().unsetColor().run()} title="Màu mặc định" className="px-2 ml-1 text-gray-500 hover:text-red-500">
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* Canh lề */}
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('left').run()} className={editor.isActive({ textAlign: 'left' }) ? 'bg-blue-200 text-blue-800' : ''} title="Canh trái">
        <AlignLeft className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('center').run()} className={editor.isActive({ textAlign: 'center' }) ? 'bg-blue-200 text-blue-800' : ''} title="Canh giữa">
        <AlignCenter className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('right').run()} className={editor.isActive({ textAlign: 'right' }) ? 'bg-blue-200 text-blue-800' : ''} title="Canh phải">
        <AlignRight className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={editor.isActive({ textAlign: 'justify' }) ? 'bg-blue-200 text-blue-800' : ''} title="Canh đều 2 bên">
        <AlignJustify className="w-4 h-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

     {/* Danh sách */}
      <Button 
        type="button"
        variant="ghost" 
        size="sm" 
        onClick={(e) => {
          e.preventDefault();
          editor.chain().focus().toggleBulletList().run();
        }} 
        className={editor.isActive('bulletList') ? 'bg-blue-200 text-blue-800' : ''} 
        title="Danh sách chấm"
      >
        <List className="w-4 h-4" />
      </Button>
      
      <Button 
        type="button"
        variant="ghost" 
        size="sm" 
        onClick={(e) => {
          e.preventDefault();
          editor.chain().focus().toggleOrderedList().run();
        }} 
        className={editor.isActive('orderedList') ? 'bg-blue-200 text-blue-800' : ''} 
        title="Danh sách số"
      >
        <ListOrdered className="w-4 h-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <Button type="button" variant="ghost" size="sm" onClick={setLink} className={editor.isActive('link') ? 'bg-blue-200' : ''} title="Chèn link">
        <LinkIcon className="w-4 h-4" />
      </Button>
      {imagePicker}

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* 👉 KHU VỰC CÔNG CỤ TABLE */}
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} title="Chèn Bảng (3x3)">
        <TableIcon className="w-4 h-4 text-indigo-600" />
      </Button>
      
  {editor.isActive('table') && (
        <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-100 rounded-md p-1 animate-in fade-in slide-in-from-left-2">
          <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-indigo-700" onClick={() => editor.chain().focus().addColumnBefore().run()} title="Chèn cột bên trái"><ArrowLeftFromLine className="w-3.5 h-3.5" /></Button>
          <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-indigo-700" onClick={() => editor.chain().focus().addColumnAfter().run()} title="Chèn cột bên phải"><ArrowRightFromLine className="w-3.5 h-3.5" /></Button>
          <div className="w-px h-4 bg-indigo-200"></div>
          <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-indigo-700" onClick={() => editor.chain().focus().addRowBefore().run()} title="Chèn dòng bên trên"><ArrowUpFromLine className="w-3.5 h-3.5" /></Button>
          <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-indigo-700" onClick={() => editor.chain().focus().addRowAfter().run()} title="Chèn dòng bên dưới"><ArrowDownFromLine className="w-3.5 h-3.5" /></Button>
          <div className="w-px h-4 bg-indigo-200"></div>
          <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-indigo-700" onClick={() => editor.chain().focus().mergeCells().run()} title="Gộp ô"><Combine className="w-3.5 h-3.5" /></Button>
          <div className="w-px h-4 bg-indigo-200"></div>
          <Button type="button" variant="ghost" size="sm" className="h-6 px-1 text-red-600 hover:text-red-700 hover:bg-red-100" onClick={() => editor.chain().focus().deleteTable().run()} title="Xóa toàn bộ bảng"><Trash2 className="w-3.5 h-3.5 mr-1" /> <span className="text-[10px] font-bold">Xóa Bảng</span></Button>
        </div>
      )}
      <div className="flex-1"></div>

      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().undo().run()} title="Hoàn tác">
        <Undo className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().redo().run()} title="Làm lại">
        <Redo className="w-4 h-4" />
      </Button>
    </div>
  );
};

// --- EDITOR CHÍNH ---
interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function Editor({ value, onChange }: EditorProps) {
  const editorRef = useRef<TiptapEditor | null>(null);
  const { uploadImage, isUploading } = useCloudinaryUpload();

  const handleImageUpload = useCallback(async (
    file: File,
    view: EditorView | null,
    event?: DragEvent
  ) => {
    if (!file.type.includes('image')) return toast.error("Vui lòng chỉ tải lên file ảnh!");
    if (file.size > 20 * 1024 * 1024) return toast.error("Ảnh quá lớn! Vui lòng chọn ảnh dưới 20MB.");

    try {
      const uploadedUrl = await uploadImage(file);
      if (uploadedUrl) {
        if (event && view) {
          const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
          if (coordinates) {
            view.dispatch(view.state.tr.insert(coordinates.pos, view.state.schema.nodes.image.create({ src: uploadedUrl })));
            return;
          }
        }
        editorRef.current?.chain().focus().setImage({ src: uploadedUrl }).run();
      }
    } catch {
      toast.error("Lỗi khi tải ảnh lên máy chủ!");
    }
  }, [uploadImage]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      FontFamily,
      FontSize, 
      TextAlign.configure({
        types: ['heading', 'paragraph'], 
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      Image.configure({ inline: true }),
      Link.configure({ openOnClick: false }),
      // Bật tính năng Table
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'w-full border-collapse border border-gray-300 my-4 text-sm',
        },
      }),
      TableRow.configure({
        HTMLAttributes: {
          class: 'border-b border-gray-200 hover:bg-gray-50/50 transition-colors',
        },
      }),
      TableHeader.configure({
        HTMLAttributes: {
          class: 'bg-gray-100 font-bold p-3 border border-gray-300 text-left',
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: 'p-3 border border-gray-300 relative',
        },
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "editor-content focus:outline-none min-h-[1000px] p-8 md:px-12 bg-white min-w-full text-[16px] leading-relaxed [&_h1]:text-4xl [&_h1]:font-black [&_h1]:mb-6 [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-4 [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-3 [&_ul]:list-disc [&_ul]:pl-8 [&_ul]:my-4 [&_ul_li]:mb-1 [&_ol]:list-decimal [&_ol]:pl-8 [&_ol]:my-4 [&_ol_li]:mb-1 [&_a]:text-blue-600 [&_a]:underline [&_p]:mb-4 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-gray-300 [&_th]:bg-gray-100 [&_th]:p-2 [&_td]:border [&_td]:border-gray-300 [&_td]:p-2 outline-none",
      },
      handleDrop: function(view, event, slice, moved) {
        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0];
          event.preventDefault(); 
          handleImageUpload(file, view, event);
          return true; 
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML()); 
    },
    immediatelyRender: false, 
  });

  useEffect(() => {
    editorRef.current = editor;
    return () => {
      editorRef.current = null;
    };
  }, [editor]);

  return (
    <>
      <div className="border border-gray-200 rounded-md bg-gray-100 shadow-inner flex flex-col font-sans h-[80vh] min-h-[600px] max-h-[1000px] overflow-hidden">
      
      {isUploading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm">
          <div className="flex flex-col items-center bg-white px-6 py-4 rounded-xl shadow-xl border border-blue-100">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-3" />
            <p className="font-bold text-gray-800">Đang đẩy ảnh lên...</p>
          </div>
        </div>
      )}

      <MenuBar
        editor={editor}
        imagePicker={(
          <ImageSourcePicker
            disabled={isUploading}
            title="Chèn ảnh vào nội dung"
            onFileSelected={(file) => handleImageUpload(file, null)}
            onLibrarySelected={(url) => editor?.chain().focus().setImage({ src: url }).run()}
          >
            {(open) => (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={open}
                title="Chèn ảnh từ máy hoặc thư viện web"
                className="border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800"
              >
                <ImageIcon className="w-4 h-4 text-blue-700" />
                <span>Chèn ảnh</span>
              </Button>
            )}
          </ImageSourcePicker>
        )}
      />
      
      {/* Thước kẻ */}
      <div className="w-full h-5 bg-gray-50 border-b border-gray-300 relative flex box-border px-8 md:px-12 overflow-hidden shadow-sm z-10 shrink-0">
          <div className="absolute inset-y-0 left-0 w-8 md:w-12 bg-gray-200 border-r border-gray-300"></div>
          <div className="absolute inset-y-0 right-0 w-8 md:w-12 bg-gray-200 border-l border-gray-300"></div>
          <div className="w-full h-full flex-1 relative opacity-40" 
                style={{
                  backgroundImage: 'repeating-linear-gradient(to right, #6b7280 0px, #6b7280 1px, transparent 1px, transparent 10px, #9ca3af 10px, #9ca3af 11px, transparent 11px, transparent 50px)',
                  backgroundSize: '50px 100%',
                  backgroundPosition: 'left bottom',
                }}>
          </div>
          <div className="absolute bottom-0 left-[2rem] md:left-[3rem] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[6px] border-b-gray-600"></div>
          <div className="absolute bottom-0 right-[2rem] md:right-[3rem] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[6px] border-b-gray-600"></div>
      </div>

      <div className="relative flex-1 overflow-y-auto bg-gray-200 p-4 md:p-8 shadow-inner">
         <div className="max-w-[850px] mx-auto bg-white shadow-xl border border-gray-300 rounded-sm min-h-[1056px] relative">
            {editor?.isEmpty && !isUploading && (
              <div className="absolute top-8 left-8 md:left-12 text-gray-300 pointer-events-none select-none italic text-sm z-0">
                Bắt đầu gõ hoặc kéo thả bảng, ảnh vào đây...
              </div>
            )}
            <div className="relative z-10">
              <EditorContent editor={editor} />
            </div>
         </div>
      </div>
      
      </div>

    </>
  );
}
