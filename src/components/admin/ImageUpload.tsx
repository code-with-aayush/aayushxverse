"use client";

import { useState, useRef, useCallback } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

type ImageUploadProps = {
  /** Current image URL (empty string = no image) */
  value: string;
  /** Called with the uploaded image URL or empty string on remove */
  onChange: (url: string) => void;
  /** "inline" for editor images, "cover" for blog cover images */
  purpose?: "inline" | "cover";
  /** Label shown above the upload area */
  label?: string;
};

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

async function compressImage(file: File, maxWidth = 1200, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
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

export function ImageUpload({ value, onChange, purpose = "inline", label }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError("");

      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed.");
        return;
      }

      setIsUploading(true);
      try {
        let uploadBlob: Blob = file;

        if (file.size > MAX_IMAGE_BYTES) {
          uploadBlob = await compressImage(file);
          if (uploadBlob.size > MAX_IMAGE_BYTES) {
            setError("Image is too large even after compression. Use a smaller image.");
            setIsUploading(false);
            return;
          }
        }

        const formData = new FormData();
        formData.append("file", uploadBlob, file.name.replace(/\.[^.]+$/, ".webp"));
        formData.append("purpose", purpose);

        const response = await fetch("/api/admin/upload-content-media", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        if (!response.ok || !data.url) {
          setError(data.error ?? "Upload failed.");
        } else {
          onChange(data.url);
        }
      } catch {
        setError("Network error during upload.");
      } finally {
        setIsUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [onChange, purpose],
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
  };

  const handleRemove = () => {
    onChange("");
    setError("");
  };

  if (value) {
    return (
      <div className="ax-image-upload">
        {label && <span className="ax-image-upload__label">{label}</span>}
        <div className="ax-image-upload__preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Uploaded" />
          <button
            type="button"
            className="ax-image-upload__remove"
            onClick={handleRemove}
            aria-label="Remove image"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ax-image-upload">
      {label && <span className="ax-image-upload__label">{label}</span>}
      <button
        type="button"
        className="ax-image-upload__trigger"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
      >
        {isUploading ? (
          <Loader2 size={16} className="ax-spin" />
        ) : (
          <ImagePlus size={16} />
        )}
        {isUploading ? "Uploading…" : "Upload image"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleInputChange}
        hidden
      />
      {error && <p className="ax-image-upload__error">{error}</p>}
    </div>
  );
}
