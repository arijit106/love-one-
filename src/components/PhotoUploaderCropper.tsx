"use client";

import React, { useEffect, useRef, useState } from "react";
import { Upload, Trash2, Crop, Loader2, RefreshCw, Check, X, ZoomIn } from "lucide-react";
import { useToast } from "./Toast";

interface PhotoUploaderCropperProps {
  value: string;
  onChange: (url: string) => void;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const OUTPUT_SIZE = 960;

export function PhotoUploaderCropper({ value, onChange }: PhotoUploaderCropperProps) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 1, h: 1 });
  const [zoom, setZoom] = useState(1.1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const [uploading, setUploading] = useState(false);
  const [dragOverDropzone, setDragOverDropzone] = useState(false);
  const [previewBoxSize, setPreviewBoxSize] = useState(280);

  useEffect(() => {
    const updateSize = () => {
      const next = Math.max(210, Math.min(280, window.innerWidth - 76));
      setPreviewBoxSize(next);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    return () => {
      if (rawSrc) URL.revokeObjectURL(rawSrc);
    };
  }, [rawSrc]);

  const openFile = (file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast("Please choose a JPG, PNG, or WebP image.", "error");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      toast("Please choose an image smaller than 12 MB.", "error");
      return;
    }
    const url = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => {
      setImgSize({ w: probe.naturalWidth, h: probe.naturalHeight });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setRawSrc(url);
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      toast("Could not read that image file.", "error");
    };
    probe.src = url;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) openFile(file);
    e.target.value = "";
  };

  // Compute rendered image scale so it always covers the crop box
  const baseScale = Math.max(previewBoxSize / imgSize.w, previewBoxSize / imgSize.h);
  const activeScale = baseScale * zoom;
  const renderedW = imgSize.w * activeScale;
  const renderedH = imgSize.h * activeScale;
  const maxOffsetX = Math.max(0, (renderedW - previewBoxSize) / 2);
  const maxOffsetY = Math.max(0, (renderedH - previewBoxSize) / 2);

  const clampOffset = (x: number, y: number, scaleMult = zoom) => {
    const s = baseScale * scaleMult;
    const mx = Math.max(0, (imgSize.w * s - previewBoxSize) / 2);
    const my = Math.max(0, (imgSize.h * s - previewBoxSize) / 2);
    return {
      x: Math.max(-mx, Math.min(mx, x)),
      y: Math.max(-my, Math.min(my, y)),
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy));
  };

  const onPointerUp = () => setDragging(false);

  const handleSaveCrop = async () => {
    if (!rawSrc) return;
    setUploading(true);
    try {
      const img = new Image();
      img.src = rawSrc;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Image load failed"));
      });

      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.fillStyle = "#FFF8F5";
      ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      // Map preview coordinates to canvas output
      const ratio = OUTPUT_SIZE / previewBoxSize;
      const drawW = renderedW * ratio;
      const drawH = renderedH * ratio;
      const drawX = (OUTPUT_SIZE - drawW) / 2 + offset.x * ratio;
      const drawY = (OUTPUT_SIZE - drawH) / 2 + offset.y * ratio;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Compression failed"))),
          "image/webp",
          0.86
        );
      });

      const form = new FormData();
      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      form.append("file", new File([blob], `photo.${ext}`, { type: blob.type || "image/jpeg" }));

      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Upload failed");
      }

      onChange(data.url);
      URL.revokeObjectURL(rawSrc);
      setRawSrc(null);
      toast("Photo cropped, optimized & uploaded! ✨", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not upload photo.", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {value ? (
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-rosewood-50/70 border border-rosewood-200/70">
          <div className="w-28 h-28 rounded-2xl overflow-hidden shadow-md border-2 border-white shrink-0 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="Uploaded recipient preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 text-center sm:text-left space-y-2">
            <p className="text-sm font-semibold text-rosewood-950">Photo uploaded & optimized</p>
            <p className="text-xs text-rosewood-700/80">
              Your photo will shine inside the surprise reveal animation.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-white border border-rosewood-200 text-rosewood-900 hover:bg-rosewood-50 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Replace Photo
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverDropzone(true);
          }}
          onDragLeave={() => setDragOverDropzone(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverDropzone(false);
            const file = e.dataTransfer.files?.[0];
            if (file) openFile(file);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition-all ${
            dragOverDropzone
              ? "border-rosewood-500 bg-rosewood-50/90 scale-[1.01]"
              : "border-rosewood-200 bg-white/80 hover:border-rosewood-400 hover:bg-rosewood-50/40"
          }`}
        >
          <div className="mx-auto w-12 h-12 rounded-2xl bg-rosewood-100 text-rosewood-600 flex items-center justify-center mb-3">
            <Upload className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-rosewood-950">
            Click to upload or drag & drop their photo
          </p>
          <p className="text-xs text-rosewood-700/75 mt-1">
            JPG, PNG or WebP • Interactive crop & reposition included • Auto-optimized
          </p>
        </div>
      )}

      {/* Crop & Reposition Modal */}
      {rawSrc && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-rosewood-950/65 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Crop and reposition photo"
        >
          <div className="bg-white rounded-3xl shadow-luxe w-full max-w-md max-h-[92dvh] overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5 my-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crop className="w-5 h-5 text-rosewood-600" />
                <h3 className="font-serif text-xl font-semibold text-rosewood-950">
                  Crop & Reposition
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(rawSrc);
                  setRawSrc(null);
                }}
                aria-label="Cancel crop"
                className="p-1.5 rounded-full hover:bg-rosewood-50 text-rosewood-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                style={{ width: previewBoxSize, height: previewBoxSize }}
                className="relative overflow-hidden rounded-2xl bg-rosewood-100 cursor-grab active:cursor-grabbing touch-none border-2 border-rosewood-200 shadow-inner"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={rawSrc}
                  alt="Crop preview"
                  draggable={false}
                  style={{
                    width: renderedW,
                    height: renderedH,
                    left: (previewBoxSize - renderedW) / 2 + offset.x,
                    top: (previewBoxSize - renderedH) / 2 + offset.y,
                  }}
                  className="absolute max-w-none select-none pointer-events-none"
                />
                {/* subtle rule of thirds grid */}
                <div className="absolute inset-0 pointer-events-none border border-white/40 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <div key={idx} className="border border-white/20" />
                  ))}
                </div>
              </div>

              <p className="text-xs text-rosewood-700/80">
                Drag photo to position {maxOffsetX === 0 && maxOffsetY === 0 ? "(zoom in to pan)" : ""}
              </p>

              <div className="w-full flex items-center gap-3">
                <ZoomIn className="w-4 h-4 text-rosewood-500 shrink-0" />
                <input
                  type="range"
                  min={1}
                  max={2.6}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => {
                    const nextZoom = Number(e.target.value);
                    setZoom(nextZoom);
                    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
                  }}
                  className="w-full accent-rosewood-600"
                  aria-label="Zoom image"
                />
                <span className="text-xs font-medium text-rosewood-700 w-10 text-right">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(rawSrc);
                  setRawSrc(null);
                }}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-rosewood-700 hover:bg-rosewood-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCrop}
                disabled={uploading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md hover:shadow-glow disabled:opacity-60 transition"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Optimizing...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Use This Photo
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
