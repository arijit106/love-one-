"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Clock, Heart } from "lucide-react";
import type { PublicSurprise } from "@/lib/types";
import { SurpriseExperience } from "./SurpriseExperience";

export function RecipientSurpriseClient({ surprise }: { surprise: PublicSurprise }) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current || surprise.is_expired || !surprise.is_active) return;
    trackedRef.current = true;
    fetch(`/api/surprises/${encodeURIComponent(surprise.public_slug)}?view=1`).catch(() => {});
  }, [surprise.public_slug, surprise.is_expired, surprise.is_active]);

  if (surprise.is_expired) {
    return (
      <div className="min-h-[100dvh] bg-romantic-mesh flex flex-col items-center justify-center px-6 text-center gap-5">
        <div className="w-16 h-16 rounded-full bg-rosewood-100 text-rosewood-600 flex items-center justify-center">
          <Clock className="w-8 h-8" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-rosewood-950">
          This surprise link has expired
        </h1>
        <p className="text-sm text-rosewood-800/80 max-w-sm leading-relaxed">
          The creator&apos;s surprise page for {surprise.recipient_name} has reached its expiration date.
          Every feeling stays warm in memory.
        </p>
        <Link
          href="/create"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-rosewood-500 to-rosewood-700 text-white text-sm font-semibold shadow-md"
        >
          <Heart className="w-4 h-4 fill-white" />
          Create a New Surprise
        </Link>
      </div>
    );
  }

  return <SurpriseExperience surprise={surprise} />;
}
