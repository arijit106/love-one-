# LOVEONE — Your Feelings, Their Surprise ❤️

A complete, responsive, AI-powered personalized surprise web platform built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase PostgreSQL & Storage** (with automatic local persistence fallback for zero-setup development), and **Gemini / OpenAI** multilingual message generation.

> *"Some Feelings Deserve More Than Words."*

---

## Features

- **Premium Landing Page** — Hero with interactive preview modal, How It Works, What You Can Create, Popular Occasions (linking directly into the wizard), live embedded Example Surprise Experience, FAQ accordion, and footer.
- **8-Step Creation Wizard** with autosave & validation:
  1. Sender Information (name, optional nickname, optional private email)
  2. Recipient Information (name, nickname, **drag/crop/zoom/reposition photo uploader** for JPG/PNG/WebP, optional memories)
  3. Relationship (13 cards + custom relationship)
  4. Occasion (15 interactive cards + custom occasion prompt)
  5. Emotions (12 multi-select mood tags)
  6. Language (**Bengali**, **English**, **Hindi**, **Bengali + English**, **Hindi + English**) & Message Length (Short / Medium / Long)
  7. **AI Personalized Note Generator** — Generates 3 distinct heartfelt notes via Gemini or OpenAI respecting strict relationship boundaries (e.g., never romantic for parents/friends, respectful zero-pressure proposals, sincere apologies). Includes Select, Edit, Copy, Generate More, Regenerate, Write My Own Note, Edit Selected Message, and Combine AI + Custom Text.
  8. **Live Theme & Style Customizer** — 12 curated themes with automatic occasion recommendations, background tint, font style (incl. Bengali & Devanagari fonts), photo frame style, floating effects, message card style, and optional Web Audio API ambient background music (Piano / Dreamy Pad / Music Box).
- **Full-Screen 4-Screen Recipient Surprise Experience** (`/surprise/[slug]`): Welcome → Surprise Animation & Photo Reveal → Personalized Animated Letter → Occasion-Adapted Closing Screen, honoring `prefers-reduced-motion` and dynamic Open Graph link previews.
- **Unique Shareable Links & WhatsApp Sharing** — Cryptographically random slugs, encoded WhatsApp share URL, native Web Share API, copy link, preview, and permanent delete.
- **Creator Dashboard** (`/dashboard`) — Managed securely with a SHA-256 hashed private creator token stored only on the creator's device (`localStorage`), never exposed in public URLs.
- **Admin Panel** (`/admin`) — Protected by `ADMIN_SECRET`, with KPI counts, AI usage logs, moderation table (delete), default expiration setting, and enable/disable toggles for themes & occasions.

---

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `GEMINI_API_KEY` (or `OPENAI_API_KEY`) for real AI message generation.
   - `ADMIN_SECRET` to unlock `/admin`.
   - *(Optional for local dev / required for Vercel production)* `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Database & Storage Setup (Production)

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the full contents of [`supabase/schema.sql`](./supabase/schema.sql).
   This creates:
   - `public.surprises`
   - `public.surprise_messages`
   - `public.ai_usage_logs`
   - `public.platform_settings`
   - Strict Row Level Security policies (locking down direct anonymous reads so private emails & token hashes are never exposed)
   - Public-read `surprise-photos` Storage bucket (5 MB limit, JPG/PNG/WebP only)
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` (or Vercel Environment Variables).

> **Note:** When Supabase env vars are omitted, LOVEONE automatically stores surprises, logs, settings, and uploaded photos on disk under `./data/` so you can run and test everything locally with zero external setup.

---

## Honest AI Configuration Behavior

LOVEONE never returns hardcoded fake AI messages. If neither `GEMINI_API_KEY` nor `OPENAI_API_KEY` is configured:
- `POST /api/generate-notes` returns HTTP `503` with `{ configured: false }`.
- Step 7 displays a clear configuration card explaining how to add your key, while keeping the **Write My Own Note** editor ready so users can still build, customize, upload photos, and share real surprises end-to-end.

---

## Security Highlights

- Server-side input validation with `zod` on every API route.
- Magic-byte MIME verification + 5 MB size cap + random filenames on image uploads.
- Path traversal protection on local upload serving.
- Private creator tokens hashed with SHA-256; timing-safe comparisons for creator & admin authorization.
- In-memory sliding-window rate limiting on AI generation, uploads, and surprise creation.
- API keys strictly server-side only (`runtime = "nodejs"`).

---

## Deployment on Vercel

1. Push this repository to GitHub/GitLab.
2. Import into Vercel and configure the environment variables from `.env.example` (strongly recommended: Supabase + Gemini API key + `ADMIN_SECRET` + `NEXT_PUBLIC_APP_URL`).
3. Deploy — Vercel automatically builds and serves all API routes and dynamic Open Graph metadata.
