"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Heart,
  Loader2,
  MessageCircle,
  Plus,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { buildWhatsAppShareUrl, THEME_MAP } from "@/lib/constants";
import type { CreatorSurpriseItem } from "@/lib/types";
import {
  formatShortDate,
  getBaseUrl,
  getStoredCreatorTokens,
  removeCreatorToken,
} from "@/lib/utils";
import { useToast } from "./Toast";

export function DashboardClient() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const newSlug = searchParams.get("new");

  const [items, setItems] = useState<CreatorSurpriseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);

  const loadSurprises = async () => {
    setLoading(true);
    try {
      const tokenMap = getStoredCreatorTokens();
      const tokens = Object.values(tokenMap);
      if (tokens.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      const res = await fetch("/api/surprises", {
        headers: {
          "x-creator-tokens": JSON.stringify(tokens),
        },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.surprises)) {
        setItems(data.surprises);
      }
    } catch {
      toast("Could not load your surprises.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSurprises();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const highlightedItem = useMemo(
    () => (newSlug ? items.find((i) => i.public_slug === newSlug) || null : null),
    [items, newSlug]
  );

  const buildShareLink = (slug: string) => `${getBaseUrl()}/surprise/${slug}`;

  const handleCopy = async (slug: string) => {
    const url = buildShareLink(slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      toast("Shareable link copied to clipboard! ❤️", "success");
      window.setTimeout(() => setCopiedSlug(null), 2200);
    } catch {
      toast("Could not copy automatically. Please copy the link manually.", "error");
    }
  };

  const handleNativeShare = async (item: CreatorSurpriseItem) => {
    const url = buildShareLink(item.public_slug);
    const text = `Hey ${item.recipient_nickname || item.recipient_name}! I created something special for you ❤️ Open this link:`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `Surprise for ${item.recipient_name} — LOVEONE`,
          text,
          url,
        });
        return;
      } catch {
        // user cancelled
        return;
      }
    }
    await handleCopy(item.public_slug);
  };

  const handleDelete = async (slug: string) => {
    setDeletingSlug(slug);
    try {
      const token = getStoredCreatorTokens()[slug];
      const res = await fetch(`/api/surprises/${encodeURIComponent(slug)}`, {
        method: "DELETE",
        headers: { "x-creator-token": token || "" },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not delete surprise.");
      }
      removeCreatorToken(slug);
      setItems((prev) => prev.filter((i) => i.public_slug !== slug));
      setConfirmDeleteSlug(null);
      toast("Surprise deleted permanently.", "info");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setDeletingSlug(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] font-semibold text-rosewood-600">
            Creator Dashboard
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950 mt-1">
            My Surprises 💌
          </h1>
          <p className="text-sm text-rosewood-700/80 mt-1">
            Managed securely from this device using your private creator token — never exposed in public links.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md hover:shadow-glow transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Surprise
        </Link>
      </div>

      {/* Newly Created Celebration Share Card */}
      {highlightedItem && (
        <div className="rounded-[1.75rem] sm:rounded-[2rem] bg-gradient-to-br from-rosewood-900 via-rosewood-800 to-rosewood-950 text-white p-5 sm:p-8 shadow-luxe space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-rosewood-200" />
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.22em] text-rosewood-200 font-semibold">
                Your Surprise Link Is Ready!
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Share this with {highlightedItem.recipient_name} ❤️
              </h2>
              <p className="text-xs sm:text-sm text-rosewood-100/80">
                WhatsApp opens with your message pre-filled — you confirm sending inside the app.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white/10 border border-white/20 rounded-2xl p-2 pl-4">
            <span className="flex-1 text-xs sm:text-sm font-mono truncate py-2 text-rosewood-50">
              {buildShareLink(highlightedItem.public_slug)}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(highlightedItem.public_slug)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-rosewood-900 text-xs sm:text-sm font-semibold hover:bg-rosewood-50 transition"
            >
              {copiedSlug === highlightedItem.public_slug ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Link
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5">
            <a
              href={buildWhatsAppShareUrl(
                buildShareLink(highlightedItem.public_slug),
                highlightedItem.recipient_nickname || highlightedItem.recipient_name
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-full text-sm font-semibold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition"
            >
              <MessageCircle className="w-4 h-4" />
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => handleNativeShare(highlightedItem)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-full text-sm font-semibold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition"
            >
              <Share2 className="w-4 h-4" />
              Share via Other Apps
            </button>
            <Link
              href={`/surprise/${highlightedItem.public_slug}`}
              target="_blank"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-full text-sm font-semibold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition"
            >
              <Eye className="w-4 h-4" />
              Preview Surprise
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDeleteSlug(highlightedItem.public_slug)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 rounded-full text-sm font-medium bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/30 text-rose-100 transition"
            >
              <Trash2 className="w-4 h-4" />
              Delete Surprise
            </button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center gap-3 text-rosewood-600">
          <Loader2 className="w-7 h-7 animate-spin" />
          <p className="text-sm font-medium">Loading your created surprises...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[2rem] bg-white/85 border border-rosewood-100 shadow-soft p-12 text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-rosewood-50 text-rosewood-500 flex items-center justify-center">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-rosewood-950">
            No surprises created on this device yet
          </h2>
          <p className="text-sm text-rosewood-700/80 max-w-md mx-auto">
            Create your first personalized surprise in just a couple of minutes, and it will appear right here for easy sharing and management.
          </p>
          <div className="pt-2">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              Create Your First Surprise
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => {
            const theme = THEME_MAP[item.theme];
            const shareUrl = buildShareLink(item.public_slug);
            return (
              <div
                key={item.id}
                className="rounded-3xl bg-white/90 border border-rosewood-100 shadow-soft p-5 flex flex-col md:flex-row md:items-center gap-5"
              >
                {/* Photo / avatar */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-rosewood-100 bg-rosewood-50 shrink-0 flex items-center justify-center">
                    {item.recipient_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.recipient_image_url}
                        alt={item.recipient_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Heart className="w-6 h-6 text-rosewood-400 fill-rosewood-200" />
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl font-semibold text-rosewood-950 truncate">
                        {item.recipient_name}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          item.is_expired
                            ? "bg-slate-100 text-slate-600"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {item.is_expired ? "Expired" : "Active"}
                      </span>
                    </div>
                    <p className="text-xs text-rosewood-700/80">
                      {item.occasion} • {item.language} • {theme?.name || item.theme}
                    </p>
                    <p className="text-[11px] text-rosewood-600/75">
                      Created {formatShortDate(item.created_at)} • {item.view_count} view
                      {item.view_count === 1 ? "" : "s"}
                    </p>
                    <p className="text-[11px] font-mono text-rosewood-600 truncate max-w-sm">
                      {shareUrl}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
                  <Link
                    href={`/surprise/${item.public_slug}`}
                    target="_blank"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-semibold bg-rosewood-50 text-rosewood-900 hover:bg-rosewood-100 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Preview
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.public_slug)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-semibold bg-white border border-rosewood-200 text-rosewood-900 hover:bg-rosewood-50 transition"
                  >
                    {copiedSlug === item.public_slug ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Copy
                  </button>
                  <a
                    href={buildWhatsAppShareUrl(
                      shareUrl,
                      item.recipient_nickname || item.recipient_name
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <Link
                    href={`/create?edit=${encodeURIComponent(item.public_slug)}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-medium bg-white border border-rosewood-200 text-rosewood-800 hover:bg-rosewood-50 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteSlug(item.public_slug)}
                    aria-label="Delete surprise"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:p-2 rounded-xl border border-rose-200 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="sm:hidden">Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDeleteSlug && (
        <div
          className="fixed inset-0 z-[95] bg-rosewood-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-luxe space-y-4">
            <h3 className="font-serif text-xl font-bold text-rosewood-950">
              Delete this surprise permanently?
            </h3>
            <p className="text-sm text-rosewood-700/85">
              Once deleted, anyone opening its link will see a &ldquo;not found&rdquo; screen. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSlug(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-rosewood-800 hover:bg-rosewood-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmDeleteSlug)}
                disabled={deletingSlug === confirmDeleteSlug}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deletingSlug === confirmDeleteSlug && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
