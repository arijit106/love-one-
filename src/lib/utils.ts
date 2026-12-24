import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function getBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
}

export function isExpiredDate(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  const ts = new Date(expiresAt).getTime();
  return Number.isFinite(ts) && ts < Date.now();
}

export const CREATOR_TOKENS_STORAGE_KEY = "loveone_creator_tokens_v1";
export const WIZARD_DRAFT_STORAGE_KEY = "loveone_wizard_draft_v1";

export function getStoredCreatorTokens(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CREATOR_TOKENS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCreatorToken(slug: string, token: string): void {
  if (typeof window === "undefined") return;
  try {
    const tokens = getStoredCreatorTokens();
    tokens[slug] = token;
    window.localStorage.setItem(CREATOR_TOKENS_STORAGE_KEY, JSON.stringify(tokens));
  } catch {
    // ignore storage quota errors
  }
}

export function removeCreatorToken(slug: string): void {
  if (typeof window === "undefined") return;
  try {
    const tokens = getStoredCreatorTokens();
    delete tokens[slug];
    window.localStorage.setItem(CREATOR_TOKENS_STORAGE_KEY, JSON.stringify(tokens));
  } catch {
    // ignore
  }
}
