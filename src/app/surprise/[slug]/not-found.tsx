import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";

export default function SurpriseNotFound() {
  return (
    <div className="min-h-[100dvh] bg-romantic-mesh flex flex-col items-center justify-center px-6 text-center gap-5">
      <div className="w-16 h-16 rounded-full bg-rosewood-100 text-rosewood-600 flex items-center justify-center">
        <Heart className="w-8 h-8" />
      </div>
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950">
        Surprise not found
      </h1>
      <p className="text-sm text-rosewood-800/80 max-w-sm leading-relaxed">
        This link may have been deleted by its creator or typed incorrectly.
      </p>
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-full text-sm font-medium border border-rosewood-200 bg-white text-rosewood-900"
        >
          Go Home
        </Link>
        <Link
          href="/create"
          className="px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md"
        >
          Create Your Surprise
        </Link>
      </div>
    </div>
  );
}
