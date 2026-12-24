"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Link2,
  Palette,
  PenLine,
  Play,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { getDefaultCustomization, OCCASIONS } from "@/lib/constants";
import type { PublicSurprise } from "@/lib/types";
import { SurpriseExperience } from "./SurpriseExperience";
import { FloatingEffects } from "./FloatingEffects";

const EXAMPLE_SURPRISE: PublicSurprise = {
  public_slug: "demo-preview",
  sender_name: "Arjun",
  recipient_name: "Ananya",
  relationship: "Girlfriend",
  occasion: "Make Someone Feel Special",
  emotions: ["Romantic", "Heart-touching"],
  language: "English",
  selected_message:
    "I don't say it nearly enough on ordinary Tuesdays, so I wanted to pause the world for a moment and remind you: your laugh is still my favorite sound, your kindness still catches me off guard, and life feels infinitely warmer simply because I get to share it with you.\n\nThank you for being my calm, my chaos, and my favorite story.",
  recipient_image_url: null,
  theme: "romantic-pink",
  customization: {
    ...getDefaultCustomization("romantic-pink"),
    cardStyle: "letter",
    photoFrame: "arch",
    animation: "hearts",
  },
  music_enabled: true,
  created_at: new Date().toISOString(),
  is_active: true,
  is_expired: false,
};

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: PenLine,
    title: "Share Your Feelings",
    desc: "Add your name, your loved one's name, upload a favorite photo, and choose your relationship & occasion.",
  },
  {
    step: "02",
    icon: Wand2,
    title: "Personalize With AI",
    desc: "Pick the emotions, language (Bengali, English, Hindi or mixed) & length — then select, edit, or write your heartfelt note.",
  },
  {
    step: "03",
    icon: Palette,
    title: "Design Their Moment",
    desc: "Choose from 12 curated themes, photo frames, fonts, floating hearts or petals, and optional soft music.",
  },
  {
    step: "04",
    icon: Link2,
    title: "Send One Magic Link",
    desc: "Generate a unique shareable URL and send it over WhatsApp or any app. No login needed for them to open it!",
  },
];

const WHAT_YOU_CAN_CREATE = [
  {
    emoji: "💍",
    title: "Respectful Proposals",
    desc: "Graceful, zero-pressure words in Bengali, Hindi, or English that let your honest heart shine.",
    gradient: "from-fuchsia-500/10 to-rose-500/10 border-fuchsia-200/70",
  },
  {
    emoji: "🌸",
    title: "Mother's & Father's Day",
    desc: "Tender, grateful tributes built specifically for parents — never awkward or overly romantic.",
    gradient: "from-pink-400/10 to-amber-400/10 border-pink-200/70",
  },
  {
    emoji: "🥺",
    title: "Sincere Apologies",
    desc: "Humble, gentle notes that acknowledge their feelings and leave space to heal at their pace.",
    gradient: "from-slate-400/10 to-indigo-400/10 border-indigo-200/70",
  },
  {
    emoji: "🎂",
    title: "Birthdays & Anniversaries",
    desc: "Celebratory keepsake pages wrapped in golden confetti, warm memories, and photo reveals.",
    gradient: "from-amber-400/10 to-rose-400/10 border-amber-200/70",
  },
  {
    emoji: "🫂",
    title: "Friendship & Thank You",
    desc: "Celebrate your chosen family, shared laughter, and people who quietly changed your life.",
    gradient: "from-teal-400/10 to-sky-400/10 border-teal-200/70",
  },
  {
    emoji: "💌",
    title: "Just Because Notes",
    desc: "No calendar date required — surprise someone special on a random evening just to make them smile.",
    gradient: "from-rose-400/10 to-pink-400/10 border-rose-200/70",
  },
];

const FAQS = [
  {
    q: "Does my loved one need an app or account to open the surprise?",
    a: "Not at all! They simply tap the unique link you share on WhatsApp or any messaging app, and the full-screen surprise opens immediately on their phone, tablet, or desktop browser.",
  },
  {
    q: "Can I write messages in Bengali, Hindi, Banglish, or Hinglish?",
    a: "Yes. LOVEONE natively supports English, Bengali (বাংলা), Hindi (हिन्दी), Bengali + English, and Hindi + English — with dedicated Bengali and Devanagari typography so every word looks beautiful.",
  },
  {
    q: "Is my recipient's photo and personal information private?",
    a: "Yes. Every surprise lives behind a random unguessable link. Optional sender emails are kept strictly private and are never shown on public pages. You also receive a private management token stored only on your device so you can edit or delete your surprise anytime.",
  },
  {
    q: "How does WhatsApp sharing work?",
    a: "Once your surprise is generated, tap 'Share on WhatsApp' to open WhatsApp with your encoded message and link pre-filled. You review and tap Send yourself — LOVEONE never sends messages automatically.",
  },
  {
    q: "Can I write my own message instead of using AI?",
    a: "Absolutely! You can use AI-generated notes as inspiration, edit them word by word, combine AI text with your own memories, or write your entire note from scratch.",
  },
  {
    q: "Can I edit or delete a surprise after sharing it?",
    a: "Yes! Visit 'My Surprises' (your Creator Dashboard) on the same device to preview, copy the link, edit the message or theme, or permanently delete a surprise whenever you wish.",
  },
];

export function LandingInteractive() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <div className="relative bg-romantic-mesh overflow-x-clip">
      <FloatingEffects mode="hearts" count={12} accentColor="rgba(223, 58, 109, 0.28)" />

      {/* 1. HERO SECTION */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 text-center lg:text-left space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosewood-200/80 px-4 py-1.5 text-xs font-semibold text-rosewood-700 shadow-sm backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-rosewood-500" />
              <span>Your Feelings, Their Surprise</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-rosewood-950 leading-[1.12] tracking-tight">
              Someone Special Deserves Something Special{" "}
              <span className="inline-block animate-pulse-soft">❤️</span>
            </h1>

            <p className="text-base sm:text-lg text-rosewood-800/85 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Turn your feelings into a beautiful surprise. Create a personalized
              message for someone who means the world to you — crafted with AI in
              Bengali, English, or Hindi and shared through one magical link.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                href="/create"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full text-base font-semibold text-white bg-gradient-to-r from-rosewood-500 via-rosewood-600 to-rosewood-700 shadow-luxe hover:shadow-glow hover:-translate-y-0.5 active:translate-y-0 transition-all"
              >
                Create Your Surprise
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-base font-semibold text-rosewood-900 bg-white/85 border border-rosewood-200 hover:bg-white shadow-sm transition"
              >
                How It Works
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-3 text-xs font-medium text-rosewood-700/80">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Private shareable links
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rosewood-500 fill-rosewood-500" />
                12 curated themes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-champagne-500" />
                Bengali • English • Hindi
              </span>
            </div>
          </motion.div>

          {/* Hero visual phone-card mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-[320px]">
              {/* Glow backdrop */}
              <div className="absolute -inset-6 bg-gradient-to-br from-rosewood-300/40 via-pink-200/35 to-champagne-300/40 blur-3xl rounded-full" />

              {/* Stacked decorative card */}
              <div className="relative rounded-[2.25rem] bg-white p-2.5 shadow-luxe border border-white/80 rotate-[1.5deg] hover:rotate-0 transition-transform duration-500">
                <div
                  className="rounded-[1.8rem] px-6 py-9 text-center space-y-5 relative overflow-hidden"
                  style={{
                    background: "linear-gradient(160deg, #FFF1F5 0%, #FFE0EC 55%, #FFD2E4 100%)",
                  }}
                >
                  <div className="w-16 h-16 mx-auto rounded-full bg-white/90 shadow-md flex items-center justify-center">
                    <Heart className="w-8 h-8 text-rosewood-600 fill-rosewood-500" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-rosewood-600">
                      For Someone Special
                    </p>
                    <h2 className="font-serif text-3xl font-bold text-rosewood-950">
                      Hey Ananya ❤️
                    </h2>
                    <p className="text-sm text-rosewood-800/80 leading-relaxed">
                      Someone special has created something just for you.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDemoModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-lg hover:scale-[1.02] transition"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Preview Example Surprise
                  </button>
                  <p className="text-[11px] text-rosewood-700/70">
                    Interactive 4-screen demo • Tap to experience
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section id="how-it-works" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-rosewood-600">
            How It Works
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950">
            From feeling to unforgettable link in minutes
          </h2>
          <p className="text-rosewood-800/80 text-sm sm:text-base">
            No design skills, no editing headaches — just your genuine heart wrapped in beauty.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.08, duration: 0.5 }}
                className="relative rounded-3xl bg-white/85 backdrop-blur-sm border border-rosewood-100 p-6 shadow-soft hover:shadow-luxe hover:-translate-y-1 transition-all"
              >
                <span className="font-serif text-xs font-bold tracking-widest text-champagne-500">
                  STEP {item.step}
                </span>
                <div className="w-11 h-11 rounded-2xl bg-rosewood-50 text-rosewood-600 flex items-center justify-center my-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-rosewood-950 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-rosewood-800/80 leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. WHAT YOU CAN CREATE */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-rosewood-600">
            What You Can Create
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950">
            Every emotion deserves its own atmosphere
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHAT_YOU_CAN_CREATE.map((card) => (
            <div
              key={card.title}
              className={`rounded-3xl bg-gradient-to-br ${card.gradient} border p-6 backdrop-blur-sm bg-white/70 hover:shadow-soft transition-all`}
            >
              <div className="text-3xl mb-3">{card.emoji}</div>
              <h3 className="font-serif text-xl font-semibold text-rosewood-950 mb-2">
                {card.title}
              </h3>
              <p className="text-sm text-rosewood-800/80 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. POPULAR OCCASIONS */}
      <section id="occasions" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs uppercase tracking-[0.25em] font-semibold text-rosewood-600">
              Popular Occasions
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950">
              Pick a moment & start creating
            </h2>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rosewood-600 hover:text-rosewood-800 transition"
          >
            See all 15 occasions
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {OCCASIONS.slice(0, 12).map((occ) => (
            <Link
              key={occ.id}
              href={`/create?occasion=${encodeURIComponent(occ.id)}`}
              className="group rounded-2xl bg-white/85 border border-rosewood-100 p-4 hover:border-rosewood-300 hover:shadow-soft transition-all flex flex-col gap-2"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform w-fit">
                {occ.emoji}
              </span>
              <span className="font-semibold text-sm text-rosewood-950 group-hover:text-rosewood-700 transition">
                {occ.label}
              </span>
              <span className="text-xs text-rosewood-700/75 line-clamp-2">
                {occ.description}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. EXAMPLE SURPRISE EXPERIENCE */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-rosewood-600">
            Example Surprise Experience
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950">
            Try opening a live surprise right here
          </h2>
          <p className="text-sm sm:text-base text-rosewood-800/80">
            Click through all four emotional screens — Welcome, Reveal, Letter, and Closing —
            exactly as your loved one will experience it.
          </p>
        </div>

        <div className="max-w-3xl mx-auto rounded-[1.75rem] sm:rounded-[2.25rem] p-1 sm:p-3 bg-white/80 border border-rosewood-200/70 shadow-luxe">
          <SurpriseExperience surprise={EXAMPLE_SURPRISE} isPreview />
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center space-y-2 mb-10">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-rosewood-600">
            FAQ
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950">
            Questions, softly answered
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-white/85 border border-rosewood-100 shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-rosewood-950 hover:bg-rosewood-50/40 transition"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-rosewood-500 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 text-sm text-rosewood-800/85 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 rounded-3xl bg-gradient-to-br from-rosewood-900 via-rosewood-800 to-rosewood-950 text-white p-8 sm:p-10 text-center space-y-4 shadow-luxe">
          <p className="font-script text-2xl text-rosewood-200">
            Some Feelings Deserve More Than Words
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-bold">
            Ready to make someone smile today?
          </h3>
          <p className="text-sm sm:text-base text-rosewood-100/85 max-w-md mx-auto">
            Start creating your personalized LOVEONE surprise page in less than two minutes.
          </p>
          <div className="pt-2">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-rosewood-900 font-semibold text-base shadow-lg hover:bg-rosewood-50 hover:scale-[1.03] transition"
            >
              Create Your Surprise ❤️
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Demo Modal triggered from Hero */}
      {demoModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-rosewood-950/70 backdrop-blur-sm flex items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Example surprise preview"
        >
          <div className="w-full h-[100dvh] sm:h-auto sm:max-w-xl sm:max-h-[92dvh] overflow-y-auto rounded-none sm:rounded-[2rem] shadow-luxe">
            <SurpriseExperience
              surprise={EXAMPLE_SURPRISE}
              isPreview
              onClosePreview={() => setDemoModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
