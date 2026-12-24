"use client";

import React from "react";
import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";

export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 group">
      <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-rosewood-400 via-rosewood-500 to-rosewood-700 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
        <Heart className="w-4 h-4 text-white fill-white" />
      </span>
      <span
        className={`font-serif text-xl font-bold tracking-tight ${
          light ? "text-white" : "text-rosewood-950"
        }`}
      >
        LOVE<span className={light ? "text-rosewood-200" : "text-rosewood-600"}>ONE</span>
      </span>
    </Link>
  );
}

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-rosewood-200/50 bg-cream-100/80 backdrop-blur-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <BrandLogo />
        <nav className="flex items-center gap-1.5 sm:gap-4">
          <Link
            href="/#how-it-works"
            className="hidden md:inline-block text-sm font-medium text-rosewood-800 hover:text-rosewood-600 transition px-2 py-1"
          >
            How It Works
          </Link>
          <Link
            href="/#occasions"
            className="hidden md:inline-block text-sm font-medium text-rosewood-800 hover:text-rosewood-600 transition px-2 py-1"
          >
            Occasions
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-rosewood-800 hover:text-rosewood-600 transition px-2.5 py-1.5 rounded-xl hover:bg-rosewood-50"
          >
            My Surprises
          </Link>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md hover:shadow-glow hover:-translate-y-0.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-rosewood-200/60 bg-cream-50/90 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2.5 max-w-sm">
            <BrandLogo />
            <p className="text-sm text-rosewood-700/85 leading-relaxed">
              &ldquo;Some Feelings Deserve More Than Words.&rdquo; Craft heartfelt,
              AI-personalized surprise pages and share them with anyone you love.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-rosewood-800">
            <Link href="/create" className="hover:text-rosewood-600 transition">
              Create a Surprise
            </Link>
            <Link href="/#how-it-works" className="hover:text-rosewood-600 transition">
              How It Works
            </Link>
            <Link href="/#faq" className="hover:text-rosewood-600 transition">
              FAQ
            </Link>
            <Link href="/dashboard" className="hover:text-rosewood-600 transition">
              My Dashboard
            </Link>
            <Link href="/admin" className="hover:text-rosewood-600 transition text-rosewood-600/80">
              Admin
            </Link>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-rosewood-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-rosewood-600/80">
          <p>© {new Date().getFullYear()} LOVEONE. Your Feelings, Their Surprise.</p>
          <p>Made with ❤️ for moments that matter.</p>
        </div>
      </div>
    </footer>
  );
}
