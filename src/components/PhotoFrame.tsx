"use client";

import React from "react";
import type { PhotoFrameStyle } from "@/lib/types";
import { Heart } from "lucide-react";

interface PhotoFrameProps {
  src?: string | null;
  alt: string;
  frame: PhotoFrameStyle;
  accent?: string;
  isDark?: boolean;
  caption?: string;
  size?: "sm" | "md" | "lg";
}

export function PhotoFrame({
  src,
  alt,
  frame,
  accent = "#DF3A6D",
  isDark = false,
  caption,
  size = "md",
}: PhotoFrameProps) {
  const dims =
    size === "sm"
      ? "w-28 h-32 sm:w-32 sm:h-36"
      : size === "lg"
      ? "w-52 h-60 max-w-[72vw] sm:w-64 sm:h-72"
      : "w-40 h-48 max-w-[68vw] sm:w-52 sm:h-60";

  const squareDims =
    size === "sm"
      ? "w-28 h-28 sm:w-32 sm:h-32"
      : size === "lg"
      ? "w-52 h-52 max-w-[72vw] sm:w-64 sm:h-64"
      : "w-40 h-40 max-w-[68vw] sm:w-52 sm:h-52";

  const imageContent = src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-cover object-center"
    />
  ) : (
    <div
      className="w-full h-full flex flex-col items-center justify-center gap-2"
      style={{
        background: isDark
          ? "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))"
          : "linear-gradient(135deg, #FFE6EC, #FBECE6)",
      }}
    >
      <Heart className="w-10 h-10 opacity-70" style={{ color: accent }} fill={accent} />
      <span
        className={`text-xs font-medium tracking-wide ${
          isDark ? "text-white/80" : "text-rosewood-800/80"
        }`}
      >
        {alt}
      </span>
    </div>
  );

  if (frame === "polaroid") {
    return (
      <div className="inline-block bg-white p-3 pb-7 rounded-sm shadow-luxe rotate-[-1.5deg] border border-black/5">
        <div className={`${squareDims} overflow-hidden rounded-[2px] bg-rosewood-50`}>
          {imageContent}
        </div>
        {caption && (
          <p className="mt-2.5 text-center font-script text-lg text-rosewood-900 leading-none">
            {caption}
          </p>
        )}
      </div>
    );
  }

  if (frame === "circle") {
    return (
      <div className="relative inline-flex items-center justify-center">
        <div
          className="absolute -inset-2 rounded-full opacity-40 blur-md"
          style={{ backgroundColor: accent }}
        />
        <div
          className={`${squareDims} relative rounded-full overflow-hidden border-4 shadow-luxe`}
          style={{ borderColor: isDark ? "rgba(255,255,255,0.78)" : "#FFFFFF" }}
        >
          {imageContent}
        </div>
      </div>
    );
  }

  if (frame === "heart") {
    return (
      <div className="relative inline-flex items-center justify-center">
        <div
          className="absolute -inset-2 heart-frame-mask opacity-30 blur-lg"
          style={{ backgroundColor: accent }}
        />
        <div
          className={`${squareDims} relative heart-frame-mask overflow-hidden border-4 shadow-luxe`}
          style={{ borderColor: accent }}
        >
          {imageContent}
        </div>
        <span
          className="absolute -bottom-2 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md border-2 border-white text-white"
          style={{ backgroundColor: accent }}
        >
          <Heart className="w-4 h-4 fill-current" />
        </span>
      </div>
    );
  }

  if (frame === "soft-square") {
    return (
      <div
        className={`${squareDims} rounded-3xl overflow-hidden border-4 shadow-luxe`}
        style={{ borderColor: isDark ? "rgba(255,255,255,0.75)" : "#FFFFFF" }}
      >
        {imageContent}
      </div>
    );
  }

  // Default: Arch
  return (
    <div className="relative inline-block">
      <div
        className="absolute -inset-2 rounded-t-[999px] rounded-b-[28px] border opacity-55"
        style={{ borderColor: accent }}
      />
      <div
        className={`${dims} relative rounded-t-[999px] rounded-b-[24px] overflow-hidden border-4 shadow-luxe`}
        style={{ borderColor: isDark ? "rgba(255,255,255,0.8)" : "#FFFFFF" }}
      >
        {imageContent}
      </div>
    </div>
  );
}
