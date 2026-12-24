"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Menu, Sparkles, X } from "lucide-react";

export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 group shrink-0">
      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-gradient-to-br from-rosewood-400 via-rosewood-500 to-rosewood-700 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
        <Heart className="w-4 h-4 text-white fill-white" />
      </span>
      <span
        className={`font-serif text-lg sm:text-xl font-bold tracking-tight ${
          light ? "text-white" : "text-rosewood-950"
        }`}
      >
        LOVE<span className={light ? "text-rosewood-200" : "text-rosewood-600"}>ONE</span>
      </span>
    </Link>
  );
}

export function SiteNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-rosewood-200/50 bg-cream-100/90 backdrop-blur-lg">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-4">
          <Link
            href="/#how-it-works"
            className="text-sm font-medium text-rosewood-800 hover:text-rosewood-600 transition px-2 py-1"
          >
            How It Works
          </Link>
          <Link
            href="/#occasions"
            className="text-sm font-medium text-rosewood-800 hover:text-rosewood-600 transition px-2 py-1"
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
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md hover:shadow-glow hover:-translate-y-0.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create</span>
          </Link>
        </nav>

        {/* Mobile Nav Actions */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md active:scale-95 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="p-2 rounded-xl border border-rosewood-200/80 bg-white/80 text-rosewood-900 active:scale-95 transition"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <nav className="md:hidden border-t border-rosewood-100 bg-cream-50/95 backdrop-blur-lg px-4 py-3 space-y-1 shadow-soft">
          <Link
            href="/#how-it-works"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-rosewood-900 hover:bg-rosewood-50"
          >
            How It Works
          </Link>
          <Link
            href="/#occasions"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-rosewood-900 hover:bg-rosewood-50"
          >
            Occasions
          </Link>
          <Link
            href="/#faq"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-rosewood-900 hover:bg-rosewood-50"
          >
            FAQ
          </Link>
          <Link
            href="/dashboard"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rosewood-900 hover:bg-rosewood-50"
          >
            My Surprises Dashboard
          </Link>
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-rosewood-600 hover:bg-rosewood-50"
          >
            Admin Console
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-rosewood-200/60 bg-cream-50/90 mt-12 sm:mt-16 safe-pb">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-7">
          <div className="space-y-2.5 max-w-sm">
            <BrandLogo />
            <p className="text-sm text-rosewood-700/85 leading-relaxed">
              &ldquo;Some Feelings Deserve More Than Words.&rdquo; Craft heartfelt,
              AI-personalized surprise pages and share them with anyone you love.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-rosewood-800 w-full md:w-auto">
            <Link href="/create" className="hover:text-rosewood-600 transition py-0.5">
              Create a Surprise
            </Link>
            <Link href="/#how-it-works" className="hover:text-rosewood-600 transition py-0.5">
              How It Works
            </Link>
            <Link href="/#faq" className="hover:text-rosewood-600 transition py-0.5">
              FAQ
            </Link>
            <Link href="/dashboard" className="hover:text-rosewood-600 transition py-0.5">
              My Dashboard
            </Link>
            <Link href="/admin" className="hover:text-rosewood-600 transition text-rosewood-600/80 py-0.5">
              Admin
            </Link>
          </div>
        </div>
        <div className="mt-8 sm:mt-10 pt-5 border-t border-rosewood-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-rosewood-600/80 text-center sm:text-left">
          <p>© {new Date().getFullYear()} LOVEONE. Your Feelings, Their Surprise.</p>
          <p>Made with ❤️ for moments that matter.</p>
        </div>
      </div>
    </footer>
  );
}
