-- ==============================================================================
-- LOVEONE — Supabase PostgreSQL Schema & Storage Setup
-- Run this SQL in your Supabase Project → SQL Editor.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- 1. Main surprises table
create table if not exists public.surprises (
  id uuid primary key default gen_random_uuid(),
  public_slug text not null unique,
  sender_name text not null,
  sender_nickname text,
  sender_email text, -- kept strictly private, never returned on public endpoints
  recipient_name text not null,
  recipient_nickname text,
  relationship_details text,
  relationship text not null,
  custom_relationship text,
  occasion text not null,
  custom_occasion text,
  emotions text[] not null default '{}',
  language text not null default 'English',
  message_length text not null default 'Medium',
  selected_message text not null,
  recipient_image_url text,
  theme text not null default 'romantic-pink',
  customization jsonb not null default '{}'::jsonb,
  music_enabled boolean not null default true,
  creator_token_hash text not null, -- SHA-256 hash of private creator token
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true
);

create index if not exists idx_surprises_public_slug on public.surprises (public_slug);
create index if not exists idx_surprises_creator_hash on public.surprises (creator_token_hash);
create index if not exists idx_surprises_active_created on public.surprises (is_active, created_at desc);

-- 2. Generated / saved messages history per surprise
create table if not exists public.surprise_messages (
  id uuid primary key default gen_random_uuid(),
  surprise_id uuid references public.surprises(id) on delete cascade,
  message_content text not null,
  generation_type text not null default 'ai', -- 'ai' | 'custom' | 'hybrid'
  created_at timestamptz not null default now()
);

create index if not exists idx_surprise_messages_surprise on public.surprise_messages (surprise_id);

-- 3. AI generation usage logs (for admin monitoring — no private message text stored)
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null, -- 'gemini' | 'openai'
  model text,
  occasion text not null,
  relationship text not null,
  language text not null,
  message_length text not null,
  success boolean not null default true,
  error_code text,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_usage_created on public.ai_usage_logs (created_at desc);

-- 4. Platform settings (single-row JSON config managed via Admin Panel)
create table if not exists public.platform_settings (
  id text primary key default 'default',
  default_expiration_days integer not null default 90,
  disabled_themes text[] not null default '{}',
  disabled_occasions text[] not null default '{}',
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (id, default_expiration_days, disabled_themes, disabled_occasions)
values ('default', 90, '{}', '{}')
on conflict (id) do nothing;

-- 5. Row Level Security (All writes & private reads go through server API using SUPABASE_SERVICE_ROLE_KEY)
alter table public.surprises enable row level security;
alter table public.surprise_messages enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.platform_settings enable row level security;

-- Lock down direct anon access so emails and creator_token_hash are never exposed.
revoke all on public.surprises from anon, authenticated;
revoke all on public.surprise_messages from anon, authenticated;
revoke all on public.ai_usage_logs from anon, authenticated;
revoke all on public.platform_settings from anon, authenticated;

-- 6. Storage Bucket for Recipient Photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'surprise-photos',
  'surprise-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Allow public read of images in the surprise-photos bucket (uploads happen server-side)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read surprise photos'
  ) then
    create policy "Public read surprise photos"
      on storage.objects for select
      using (bucket_id = 'surprise-photos');
  end if;
end $$;
