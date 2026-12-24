"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Heart, MailOpen, RotateCcw, Sparkles, X } from "lucide-react";
import { getOccasionClosing, THEME_MAP } from "@/lib/constants";
import type { FontStyle, PublicSurprise } from "@/lib/types";
import { FloatingEffects } from "./FloatingEffects";
import { PhotoFrame } from "./PhotoFrame";
import { AmbientMusicPlayer } from "./AmbientMusicPlayer";

interface SurpriseExperienceProps {
  surprise: PublicSurprise;
  isPreview?: boolean;
  onClosePreview?: () => void;
}

const FONT_CLASS: Record<FontStyle, string> = {
  serif: "font-serif",
  script: "font-script text-[1.35em] leading-[1.65]",
  sans: "font-sans",
  rounded: "font-sans tracking-[0.01em]",
};

export function SurpriseExperience({
  surprise,
  isPreview = false,
  onClosePreview,
}: SurpriseExperienceProps) {
  const reducedMotion = useReducedMotion();
  const [screen, setScreen] = useState<1 | 2 | 3 | 4>(1);
  const theme = THEME_MAP[surprise.theme] ?? THEME_MAP["romantic-pink"];
  const c = surprise.customization;
  const accent = c.accentColor || theme.accent;
  const displayName = surprise.recipient_nickname?.trim() || surprise.recipient_name;
  const closing = getOccasionClosing(surprise.occasion, displayName);

  // Auto-advance Screen 2 reveal softly after 3.2s? No, give a lovely button too so user controls pace!
  useEffect(() => {
    if (screen !== 2) return;
    const t = window.setTimeout(() => {
      // keep subtle manual button visible so nobody is rushed
    }, 600);
    return () => window.clearTimeout(t);
  }, [screen]);

  const cardSurfaceClass =
    c.cardStyle === "glass"
      ? "backdrop-blur-xl shadow-luxe"
      : c.cardStyle === "parchment"
      ? "shadow-luxe"
      : c.cardStyle === "keepsake"
      ? "shadow-luxe ring-1 ring-offset-4 ring-offset-transparent"
      : "shadow-luxe";

  const cardBg =
    c.cardStyle === "parchment"
      ? theme.isDark
        ? "rgba(44, 34, 30, 0.88)"
        : "#FFFBF4"
      : theme.cardBg;

  const transition = reducedMotion
    ? { duration: 0.15 }
    : { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      className={`relative w-full overflow-hidden flex flex-col ${
        isPreview ? "min-h-[560px] rounded-[2rem]" : "min-h-[100dvh]"
      }`}
      style={{
        background: theme.bgGradient,
        color: theme.textPrimary,
      }}
    >
      {/* Optional tint overlay */}
      {c.bgTint && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundColor: c.bgTint }}
        />
      )}

      {/* Subtle corner decorative halos */}
      {c.showDecorations && (
        <>
          <div
            aria-hidden="true"
            className="absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl opacity-30 pointer-events-none"
            style={{ backgroundColor: accent }}
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-25 pointer-events-none"
            style={{ backgroundColor: accent }}
          />
        </>
      )}

      {/* Floating ambient particles */}
      {c.showDecorations && (
        <FloatingEffects
          mode={c.animation}
          accentColor={accent}
          isDark={theme.isDark}
          count={isPreview ? 10 : 18}
          contained={isPreview}
        />
      )}

      {/* Minimal top control bar (music + optional close in preview) */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-5">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] font-semibold opacity-75"
            style={{ color: theme.textSecondary }}
          >
            <Heart className="w-3 h-3 fill-current" style={{ color: accent }} />
            LOVEONE
          </span>
        </div>

        <div className="flex items-center gap-2">
          <AmbientMusicPlayer
            mood={c.musicMood}
            enabled={surprise.music_enabled}
            isDark={theme.isDark}
            compact={isPreview}
          />
          {isPreview && onClosePreview && (
            <button
              type="button"
              onClick={onClosePreview}
              aria-label="Close preview"
              className={`p-2 rounded-full border backdrop-blur-md transition ${
                theme.isDark
                  ? "bg-white/10 border-white/20 text-white hover:bg-white/20"
                  : "bg-white/80 border-black/10 text-rosewood-900 hover:bg-white"
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Centered Experience */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-6 sm:py-10">
        <AnimatePresence mode="wait">
          {/* SCREEN 1: WELCOME */}
          {screen === 1 && (
            <motion.section
              key="screen-1"
              initial={{ opacity: 0, y: reducedMotion ? 0 : 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -20, scale: 0.97 }}
              transition={transition}
              className="w-full max-w-md text-center flex flex-col items-center gap-6"
            >
              <motion.div
                animate={
                  reducedMotion
                    ? undefined
                    : { scale: [1, 1.08, 1], rotate: [0, 3, -3, 0] }
                }
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 rounded-full flex items-center justify-center shadow-luxe border"
                style={{
                  backgroundColor: theme.accentSoft,
                  borderColor: theme.cardBorder,
                }}
              >
                <MailOpen className="w-9 h-9" style={{ color: accent }} />
              </motion.div>

              <div className="space-y-3">
                <p
                  className="text-xs uppercase tracking-[0.26em] font-semibold"
                  style={{ color: theme.textSecondary }}
                >
                  {surprise.occasion === "Other" && surprise.custom_occasion
                    ? surprise.custom_occasion
                    : surprise.occasion}
                </p>
                <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight break-words">
                  Hey {displayName} ❤️
                </h1>
                <p
                  className="text-base sm:text-lg leading-relaxed max-w-xs mx-auto"
                  style={{ color: theme.textSecondary }}
                >
                  Someone special has created something just for you.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setScreen(2)}
                className="group mt-2 inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full font-semibold text-base shadow-luxe hover:scale-[1.03] active:scale-[0.98] transition-transform"
                style={{ background: theme.buttonBg, color: theme.buttonText }}
              >
                <Sparkles className="w-4 h-4" />
                Open Your Surprise
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.section>
          )}

          {/* SCREEN 2: SURPRISE ANIMATION & PHOTO REVEAL */}
          {screen === 2 && (
            <motion.section
              key="screen-2"
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -18 }}
              transition={transition}
              className="w-full max-w-md text-center flex flex-col items-center gap-6"
            >
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reducedMotion ? 0 : 0.15, duration: 0.5 }}
                className="text-xs uppercase tracking-[0.26em] font-semibold"
                style={{ color: theme.textSecondary }}
              >
                Especially for you
              </motion.p>

              <motion.div
                initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.78, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  delay: reducedMotion ? 0 : 0.25,
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <PhotoFrame
                  src={surprise.recipient_image_url}
                  alt={surprise.recipient_name}
                  frame={c.photoFrame}
                  accent={accent}
                  isDark={theme.isDark}
                  caption={displayName}
                  size={isPreview ? "md" : "lg"}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reducedMotion ? 0 : 0.55, duration: 0.6 }}
                className="space-y-1.5"
              >
                <h2 className="font-serif text-3xl sm:text-4xl font-bold">
                  {surprise.recipient_name}
                </h2>
                <p className="text-sm sm:text-base" style={{ color: theme.textSecondary }}>
                  From {surprise.sender_nickname || surprise.sender_name}, with every bit of heart
                </p>
              </motion.div>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reducedMotion ? 0 : 0.85, duration: 0.5 }}
                onClick={() => setScreen(3)}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold shadow-luxe hover:scale-[1.03] active:scale-[0.98] transition-transform"
                style={{ background: theme.buttonBg, color: theme.buttonText }}
              >
                Read My Note
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </motion.section>
          )}

          {/* SCREEN 3: PERSONALIZED MESSAGE */}
          {screen === 3 && (
            <motion.section
              key="screen-3"
              initial={{ opacity: 0, y: reducedMotion ? 0 : 28, rotateX: reducedMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -18 }}
              transition={transition}
              className="w-full max-w-xl"
            >
              <div
                className={`relative rounded-[1.75rem] sm:rounded-[2rem] border p-5 sm:p-10 ${
                  c.cardStyle === "letter" ? "mt-6" : ""
                } ${cardSurfaceClass}`}
                style={{
                  backgroundColor: cardBg,
                  borderColor: theme.cardBorder,
                }}
              >
                {/* Wax seal badge for letter style */}
                {c.cardStyle === "letter" && (
                  <div
                    className="mx-auto -mt-11 sm:-mt-14 mb-4 sm:mb-5 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-luxe border-2 border-white/80 text-white"
                    style={{ backgroundColor: theme.sealColor }}
                  >
                    <Heart className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                  </div>
                )}

                <div className="space-y-5 text-left">
                  <p
                    className="font-serif text-xl sm:text-2xl font-semibold"
                    style={{ color: theme.textPrimary }}
                  >
                    Dear {displayName},
                  </p>

                  <div
                    className={`whitespace-pre-line text-base sm:text-lg leading-[1.85] ${
                      FONT_CLASS[c.fontStyle] || "font-serif"
                    }`}
                    style={{ color: theme.textPrimary }}
                  >
                    {surprise.selected_message}
                  </div>

                  <div
                    className="pt-5 mt-5 border-t flex items-end justify-between gap-4"
                    style={{ borderColor: theme.cardBorder }}
                  >
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.textSecondary }}>
                        {surprise.occasion === "Say Sorry"
                          ? "Sincerely,"
                          : surprise.occasion === "Mother's Day Wish" ||
                            surprise.occasion === "Father's Day Wish" ||
                            surprise.occasion === "Thank You"
                          ? "With all my gratitude,"
                          : surprise.occasion === "Friendship Message"
                          ? "Always your friend,"
                          : "With love,"}
                      </p>
                      <p className="font-script text-3xl mt-1" style={{ color: accent }}>
                        {surprise.sender_name} ❤️
                      </p>
                    </div>

                    {surprise.recipient_image_url && (
                      <div
                        className="w-12 h-12 rounded-full overflow-hidden border-2 shadow-sm shrink-0"
                        style={{ borderColor: accent }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={surprise.recipient_image_url}
                          alt={surprise.recipient_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setScreen(2)}
                  className="px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border backdrop-blur-sm opacity-85 hover:opacity-100 transition"
                  style={{ borderColor: theme.cardBorder, color: theme.textPrimary }}
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setScreen(4)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm sm:text-base font-semibold shadow-luxe hover:scale-[1.03] active:scale-[0.98] transition-transform"
                  style={{ background: theme.buttonBg, color: theme.buttonText }}
                >
                  One Last Thing
                  <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </motion.section>
          )}

          {/* SCREEN 4: FINAL SURPRISE */}
          {screen === 4 && (
            <motion.section
              key="screen-4"
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
              className="w-full max-w-lg text-center flex flex-col items-center gap-6"
            >
              <motion.div
                animate={reducedMotion ? undefined : { scale: [1, 1.12, 1] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 rounded-full flex items-center justify-center shadow-luxe"
                style={{ background: theme.buttonBg, color: theme.buttonText }}
              >
                <Heart className="w-9 h-9 fill-current" />
              </motion.div>

              <div className="space-y-3">
                <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-snug">
                  {closing.heading}
                </h2>
                <p
                  className="text-base sm:text-lg leading-relaxed max-w-md mx-auto"
                  style={{ color: theme.textSecondary }}
                >
                  {closing.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setScreen(1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium border backdrop-blur-md transition hover:scale-[1.02]"
                  style={{ borderColor: theme.cardBorder, color: theme.textPrimary }}
                >
                  <RotateCcw className="w-4 h-4" />
                  Replay Surprise
                </button>
                {!isPreview && (
                  <Link
                    href="/create"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold shadow-luxe transition hover:scale-[1.02]"
                    style={{ background: theme.buttonBg, color: theme.buttonText }}
                  >
                    <Sparkles className="w-4 h-4" />
                    Create One Too
                  </Link>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Progress dots */}
      <footer className="relative z-10 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-1">
        {[1, 2, 3, 4].map((dot) => (
          <button
            key={dot}
            type="button"
            onClick={() => setScreen(dot as 1 | 2 | 3 | 4)}
            aria-label={`Go to surprise screen ${dot}`}
            className="p-2 flex items-center justify-center"
          >
            <span
              className="block h-2 rounded-full transition-all duration-300"
              style={{
                width: screen === dot ? 26 : 8,
                backgroundColor: accent,
                opacity: screen === dot ? 1 : 0.35,
              }}
            />
          </button>
        ))}
      </footer>
    </div>
  );
}
