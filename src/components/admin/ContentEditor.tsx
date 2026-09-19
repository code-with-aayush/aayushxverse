"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TiptapImage from "@tiptap/extension-image";
import { Table, TableRow, TableCell, TableHeader } from "@tiptap/extension-table";
import TiptapLink from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown as MarkdownExtension } from "tiptap-markdown";
import { useState, useCallback, useEffect, useRef } from "react";
import {
  Bold, Italic, Strikethrough, Heading2, Heading3, Heading4,
  List, ListOrdered, Quote, Code, FileCode,
  Link as LinkIcon, ImagePlus, TableIcon, Minus,
  Eye, Pencil, FileText, Undo2, Redo2, Loader2,
} from "lucide-react";
import { EditorPreview } from "./EditorPreview";

type ContentEditorProps = {
  initialContent: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  autosaveKey?: string;
};

export function ContentEditor({ initialContent, onChange, placeholder, autosaveKey }: ContentEditorProps) {
  const [mode, setMode] = useState<"edit" | "preview" | "source">("edit");
  const [markdownSource, setMarkdownSource] = useState(initialContent);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const linkInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      TiptapImage.configure({ inline: false, allowBase64: false }),
      Table.configure({ resizable: false }),
      TableRow,
      TableCell,
      TableHeader,
      TiptapLink.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({ placeholder: placeholder ?? "Start writing your content…" }),
      MarkdownExtension.configure({
        html: false,
        transformPastedText: true,
        transformCopiedText: true,
      }),
    ],
    content: "",
    immediatelyRender: false,
    onCreate: ({ editor: ed }) => {
      const content = (autosaveKey && typeof window !== "undefined" && localStorage.getItem(autosaveKey)) || initialContent;
      if (content) ed.commands.setContent(content);
    },
    onUpdate: ({ editor: ed }) => {
      const md = (ed.storage as unknown as { markdown: { getMarkdown: () => string } }).markdown.getMarkdown();
      setMarkdownSource(md);
      onChange(md);
      if (autosaveKey && typeof window !== "undefined") {
        localStorage.setItem(autosaveKey, md);
      }
    },
  });

  const clearAutosave = useCallback(() => {
    if (autosaveKey && typeof window !== "undefined") {
      localStorage.removeItem(autosaveKey);
    }
  }, [autosaveKey]);

  useEffect(() => {
    return () => { clearAutosave(); };
  }, [clearAutosave]);

  const handleImageUpload = useCallback(async (file: File) => {
    if (!editor || !file.type.startsWith("image/")) return;
    setIsUploadingImage(true);
    try {
      let uploadBlob: Blob = file;
      if (file.size > 2 * 1024 * 1024) {
        uploadBlob = await compressClientImage(file);
      }
      const formData = new FormData();
      formData.append("file", uploadBlob, file.name.replace(/\.[^.]+$/, ".webp"));
      formData.append("purpose", "inline");
      const response = await fetch("/api/admin/upload-content-media", {
        method: "POST", body: formData,
      });
      const data = await response.json();
      if (response.ok && data.url) {
        editor.chain().focus().setImage({ src: data.url, alt: "" }).run();
      }
    } catch { /* network error - silent */ }
    finally {
      setIsUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }, [editor]);

  const insertLink = useCallback(() => {
    if (!editor || !linkUrl.trim()) { setShowLinkInput(false); return; }
    editor.chain().focus().setLink({ href: linkUrl.trim() }).run();
    setLinkUrl("");
    setShowLinkInput(false);
  }, [editor, linkUrl]);

  const insertTable = useCallback(() => {
    editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor]);

  if (!editor) return <div className="ax-editor-loading">Loading editor…</div>;

  return (
    <div className="ax-editor">
      <div className="ax-editor-tabs">
        <button type="button" className={mode === "edit" ? "active" : ""} onClick={() => setMode("edit")}>
          <Pencil size={14} /> Edit
        </button>
        <button type="button" className={mode === "preview" ? "active" : ""} onClick={() => setMode("preview")}>
          <Eye size={14} /> Preview
        </button>
        <button type="button" className={mode === "source" ? "active" : ""} onClick={() => setMode("source")}>
          <FileText size={14} /> Source
        </button>
      </div>

      {mode === "edit" && (
        <>
          <Toolbar
            editor={editor}
            onImageClick={() => imageInputRef.current?.click()}
            isUploadingImage={isUploadingImage}
            onLinkClick={() => { setShowLinkInput(!showLinkInput); setTimeout(() => linkInputRef.current?.focus(), 50); }}
            onTableClick={insertTable}
          />
          {showLinkInput && (
            <div className="ax-editor-link-input">
              <input
                ref={linkInputRef}
                type="url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); insertLink(); } if (e.key === "Escape") setShowLinkInput(false); }}
              />
              <button type="button" onClick={insertLink}>Insert</button>
              <button type="button" onClick={() => setShowLinkInput(false)}>Cancel</button>
            </div>
          )}
          <EditorContent editor={editor} className="ax-editor-content" />
          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleImageUpload(f); }}
            hidden
          />
        </>
      )}

      {mode === "preview" && <EditorPreview markdown={markdownSource} />}

      {mode === "source" && (
        <pre className="ax-editor-source"><code>{markdownSource}</code></pre>
      )}
    </div>
  );
}

function ToolBtn({ onClick, isActive, label, icon, disabled }: {
  onClick: () => void; isActive?: boolean; label: string;
  icon: React.ReactNode; disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={`ax-editor-toolbar__btn${isActive ? " active" : ""}`}
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
    >
      {icon}
    </button>
  );
}

function Toolbar({ editor, onImageClick, isUploadingImage, onLinkClick, onTableClick }: {
  editor: Editor; onImageClick: () => void; isUploadingImage: boolean;
  onLinkClick: () => void; onTableClick: () => void;
}) {
  return (
    <div className="ax-editor-toolbar">
      <div className="ax-editor-toolbar__group">
        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive("bold")} label="Bold" icon={<Bold size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive("italic")} label="Italic" icon={<Italic size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive("strike")} label="Strikethrough" icon={<Strikethrough size={15} />} />
      </div>
      <div className="ax-editor-toolbar__group">
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive("heading", { level: 2 })} label="Heading 2" icon={<Heading2 size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive("heading", { level: 3 })} label="Heading 3" icon={<Heading3 size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} isActive={editor.isActive("heading", { level: 4 })} label="Heading 4" icon={<Heading4 size={15} />} />
      </div>
      <div className="ax-editor-toolbar__group">
        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive("bulletList")} label="Bullet list" icon={<List size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive("orderedList")} label="Numbered list" icon={<ListOrdered size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive("blockquote")} label="Blockquote" icon={<Quote size={15} />} />
      </div>
      <div className="ax-editor-toolbar__group">
        <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} isActive={editor.isActive("code")} label="Inline code" icon={<Code size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} isActive={editor.isActive("codeBlock")} label="Code block" icon={<FileCode size={15} />} />
        <ToolBtn onClick={onLinkClick} isActive={editor.isActive("link")} label="Insert link" icon={<LinkIcon size={15} />} />
      </div>
      <div className="ax-editor-toolbar__group">
        <ToolBtn onClick={onImageClick} label="Upload image" disabled={isUploadingImage} icon={isUploadingImage ? <Loader2 size={15} className="ax-spin" /> : <ImagePlus size={15} />} />
        <ToolBtn onClick={onTableClick} label="Insert table" icon={<TableIcon size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} label="Horizontal rule" icon={<Minus size={15} />} />
      </div>
      <div className="ax-editor-toolbar__group">
        <ToolBtn onClick={() => editor.chain().focus().undo().run()} label="Undo" disabled={!editor.can().undo()} icon={<Undo2 size={15} />} />
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} label="Redo" disabled={!editor.can().redo()} icon={<Redo2 size={15} />} />
      </div>
    </div>
  );
}

async function compressClientImage(file: File, maxWidth = 1200, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) { h = Math.round((h * maxWidth) / w); w = maxWidth; }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("Canvas not supported")); return; }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Compression failed"))),
        "image/webp",
        quality,
      );
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = URL.createObjectURL(file);
  });
}
