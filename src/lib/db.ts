import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import type {
  AdminSurpriseItem,
  AiUsageLog,
  CreatorSurpriseItem,
  PlatformSettings,
  PublicSurprise,
  SurpriseMessageHistory,
  SurpriseRecord,
  ThemeId,
} from "./types";
import { getDefaultCustomization } from "./constants";
import { isExpiredDate } from "./utils";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "loveone-db.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

interface LocalDatabase {
  surprises: SurpriseRecord[];
  surprise_messages: SurpriseMessageHistory[];
  ai_usage_logs: AiUsageLog[];
  platform_settings: PlatformSettings;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  default_expiration_days: Number(process.env.DEFAULT_EXPIRATION_DAYS) || 90,
  disabled_themes: [],
  disabled_occasions: [],
  updated_at: new Date().toISOString(),
};

let supabaseSingleton: SupabaseClient | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

export function getStorageMode(): "supabase" | "local" {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return url && key ? "supabase" : "local";
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (getStorageMode() !== "supabase") return null;
  if (!supabaseSingleton) {
    supabaseSingleton = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
      process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
      {
        auth: { persistSession: false, autoRefreshToken: false },
      }
    );
  }
  return supabaseSingleton;
}

async function ensureLocalDirs() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function readLocalDb(): Promise<LocalDatabase> {
  await ensureLocalDirs();
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    return {
      surprises: Array.isArray(parsed.surprises) ? parsed.surprises : [],
      surprise_messages: Array.isArray(parsed.surprise_messages) ? parsed.surprise_messages : [],
      ai_usage_logs: Array.isArray(parsed.ai_usage_logs) ? parsed.ai_usage_logs : [],
      platform_settings: parsed.platform_settings
        ? {
            default_expiration_days:
              typeof parsed.platform_settings.default_expiration_days === "number"
                ? parsed.platform_settings.default_expiration_days
                : DEFAULT_SETTINGS.default_expiration_days,
            disabled_themes: Array.isArray(parsed.platform_settings.disabled_themes)
              ? parsed.platform_settings.disabled_themes
              : [],
            disabled_occasions: Array.isArray(parsed.platform_settings.disabled_occasions)
              ? parsed.platform_settings.disabled_occasions
              : [],
            updated_at: parsed.platform_settings.updated_at || DEFAULT_SETTINGS.updated_at,
          }
        : { ...DEFAULT_SETTINGS },
    };
  } catch {
    return {
      surprises: [],
      surprise_messages: [],
      ai_usage_logs: [],
      platform_settings: { ...DEFAULT_SETTINGS },
    };
  }
}

async function withLocalWrite<T>(fn: (db: LocalDatabase) => Promise<T> | T): Promise<T> {
  const next = writeQueue.then(async () => {
    const db = await readLocalDb();
    const result = await fn(db);
    await ensureLocalDirs();
    const tmp = `${DB_FILE}.tmp.${Date.now()}`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf-8");
    await fs.rename(tmp, DB_FILE);
    return result;
  });
  writeQueue = next.catch(() => {});
  return next;
}

export function toPublicSurprise(row: SurpriseRecord): PublicSurprise {
  return {
    public_slug: row.public_slug,
    sender_name: row.sender_name,
    sender_nickname: row.sender_nickname || null,
    recipient_name: row.recipient_name,
    recipient_nickname: row.recipient_nickname || null,
    relationship: row.relationship,
    custom_relationship: row.custom_relationship || null,
    occasion: row.occasion,
    custom_occasion: row.custom_occasion || null,
    emotions: row.emotions || [],
    language: row.language,
    selected_message: row.selected_message,
    recipient_image_url: row.recipient_image_url || null,
    theme: row.theme,
    customization: {
      ...getDefaultCustomization(row.theme),
      ...(row.customization || {}),
    },
    music_enabled: Boolean(row.music_enabled),
    created_at: row.created_at,
    expires_at: row.expires_at || null,
    is_active: Boolean(row.is_active),
    is_expired: isExpiredDate(row.expires_at),
  };
}

export function toCreatorSurpriseItem(row: SurpriseRecord): CreatorSurpriseItem {
  return {
    ...toPublicSurprise(row),
    id: row.id,
    relationship_details: row.relationship_details || null,
    message_length: row.message_length,
    message_source: row.message_source || "custom",
    view_count: row.view_count || 0,
    updated_at: row.updated_at || row.created_at,
  };
}

export function toAdminSurpriseItem(row: SurpriseRecord): AdminSurpriseItem {
  return {
    id: row.id,
    public_slug: row.public_slug,
    sender_name: row.sender_name,
    recipient_name: row.recipient_name,
    relationship: row.custom_relationship ? `${row.relationship} (${row.custom_relationship})` : row.relationship,
    occasion: row.custom_occasion ? `${row.occasion} (${row.custom_occasion})` : row.occasion,
    language: row.language,
    theme: row.theme,
    has_photo: Boolean(row.recipient_image_url),
    view_count: row.view_count || 0,
    created_at: row.created_at,
    expires_at: row.expires_at || null,
    is_active: Boolean(row.is_active),
    is_expired: isExpiredDate(row.expires_at),
  };
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("platform_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();
    if (data) {
      return {
        default_expiration_days: data.default_expiration_days ?? DEFAULT_SETTINGS.default_expiration_days,
        disabled_themes: (data.disabled_themes ?? []) as ThemeId[],
        disabled_occasions: data.disabled_occasions ?? [],
        updated_at: data.updated_at ?? new Date().toISOString(),
      };
    }
    return { ...DEFAULT_SETTINGS };
  }
  const db = await readLocalDb();
  return db.platform_settings;
}

export async function updatePlatformSettings(
  next: Omit<PlatformSettings, "updated_at">
): Promise<PlatformSettings> {
  const updated: PlatformSettings = {
    default_expiration_days: next.default_expiration_days,
    disabled_themes: next.disabled_themes,
    disabled_occasions: next.disabled_occasions,
    updated_at: new Date().toISOString(),
  };

  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb
      .from("platform_settings")
      .upsert({ id: "default", ...updated }, { onConflict: "id" });
    if (error) throw new Error(error.message);
    return updated;
  }

  return withLocalWrite((db) => {
    db.platform_settings = updated;
    return updated;
  });
}

export async function createSurpriseRecord(
  record: Omit<SurpriseRecord, "id" | "created_at" | "updated_at" | "view_count">,
  generatedMessages: string[] = []
): Promise<SurpriseRecord> {
  const now = new Date().toISOString();
  const sb = getSupabaseAdmin();

  if (sb) {
    const { data, error } = await sb
      .from("surprises")
      .insert({
        public_slug: record.public_slug,
        sender_name: record.sender_name,
        sender_nickname: record.sender_nickname || null,
        sender_email: record.sender_email || null,
        recipient_name: record.recipient_name,
        recipient_nickname: record.recipient_nickname || null,
        relationship_details: record.relationship_details || null,
        relationship: record.relationship,
        custom_relationship: record.custom_relationship || null,
        occasion: record.occasion,
        custom_occasion: record.custom_occasion || null,
        emotions: record.emotions,
        language: record.language,
        message_length: record.message_length,
        selected_message: record.selected_message,
        recipient_image_url: record.recipient_image_url || null,
        theme: record.theme,
        customization: record.customization,
        music_enabled: record.music_enabled,
        creator_token_hash: record.creator_token_hash,
        expires_at: record.expires_at || null,
        is_active: true,
        view_count: 0,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to save surprise in Supabase.");
    }

    const msgRows = [
      {
        surprise_id: data.id,
        message_content: record.selected_message,
        generation_type: record.message_source || "custom",
      },
      ...generatedMessages
        .filter((m) => m.trim() && m.trim() !== record.selected_message.trim())
        .slice(0, 5)
        .map((m) => ({
          surprise_id: data.id,
          message_content: m.trim(),
          generation_type: "ai",
        })),
    ];

    if (msgRows.length > 0) {
      await sb.from("surprise_messages").insert(msgRows);
    }

    return { ...(data as SurpriseRecord), message_source: record.message_source };
  }

  const created: SurpriseRecord = {
    ...record,
    id: crypto.randomUUID(),
    view_count: 0,
    created_at: now,
    updated_at: now,
  };

  return withLocalWrite((db) => {
    db.surprises.unshift(created);
    db.surprise_messages.push({
      id: crypto.randomUUID(),
      surprise_id: created.id,
      message_content: created.selected_message,
      generation_type: created.message_source || "custom",
      created_at: now,
    });
    for (const msg of generatedMessages.slice(0, 5)) {
      if (msg.trim() && msg.trim() !== created.selected_message.trim()) {
        db.surprise_messages.push({
          id: crypto.randomUUID(),
          surprise_id: created.id,
          message_content: msg.trim(),
          generation_type: "ai",
          created_at: now,
        });
      }
    }
    return created;
  });
}

export async function getSurpriseBySlug(slug: string): Promise<SurpriseRecord | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("surprises")
      .select("*")
      .eq("public_slug", slug)
      .maybeSingle();
    if (error || !data) return null;
    return data as SurpriseRecord;
  }

  const db = await readLocalDb();
  return db.surprises.find((s) => s.public_slug === slug) || null;
}

export async function incrementSurpriseView(slug: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("surprises")
      .select("view_count")
      .eq("public_slug", slug)
      .maybeSingle();
    if (data) {
      await sb
        .from("surprises")
        .update({ view_count: (data.view_count || 0) + 1 })
        .eq("public_slug", slug);
    }
    return;
  }

  await withLocalWrite((db) => {
    const item = db.surprises.find((s) => s.public_slug === slug);
    if (item && item.is_active) {
      item.view_count = (item.view_count || 0) + 1;
    }
  });
}

export async function getSurprisesByTokenHashes(
  hashes: string[]
): Promise<SurpriseRecord[]> {
  if (hashes.length === 0) return [];
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("surprises")
      .select("*")
      .in("creator_token_hash", hashes)
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data as SurpriseRecord[];
  }

  const set = new Set(hashes);
  const db = await readLocalDb();
  return db.surprises
    .filter((s) => s.is_active && set.has(s.creator_token_hash))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function updateSurpriseBySlug(
  slug: string,
  patch: Partial<SurpriseRecord>
): Promise<SurpriseRecord | null> {
  const now = new Date().toISOString();
  const sb = getSupabaseAdmin();
  if (sb) {
    const allowed: Record<string, unknown> = { updated_at: now };
    const keys: (keyof SurpriseRecord)[] = [
      "sender_name",
      "sender_nickname",
      "recipient_name",
      "recipient_nickname",
      "relationship_details",
      "relationship",
      "custom_relationship",
      "occasion",
      "custom_occasion",
      "emotions",
      "language",
      "message_length",
      "selected_message",
      "recipient_image_url",
      "theme",
      "customization",
      "music_enabled",
      "is_active",
    ];
    for (const k of keys) {
      if (k in patch && patch[k] !== undefined) allowed[k] = patch[k];
    }
    const { data, error } = await sb
      .from("surprises")
      .update(allowed)
      .eq("public_slug", slug)
      .select("*")
      .maybeSingle();
    if (error || !data) return null;
    return data as SurpriseRecord;
  }

  return withLocalWrite((db) => {
    const idx = db.surprises.findIndex((s) => s.public_slug === slug);
    if (idx === -1) return null;
    db.surprises[idx] = {
      ...db.surprises[idx],
      ...patch,
      updated_at: now,
    };
    return db.surprises[idx];
  });
}

export async function deleteSurpriseBySlug(slug: string): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error, count } = await sb
      .from("surprises")
      .delete({ count: "exact" })
      .eq("public_slug", slug);
    if (error) return false;
    return (count ?? 0) > 0;
  }

  return withLocalWrite((db) => {
    const idx = db.surprises.findIndex((s) => s.public_slug === slug);
    if (idx === -1) return false;
    const removed = db.surprises.splice(idx, 1)[0];
    db.surprise_messages = db.surprise_messages.filter((m) => m.surprise_id !== removed.id);
    return true;
  });
}

export async function logAiUsage(entry: Omit<AiUsageLog, "id" | "created_at">): Promise<void> {
  const now = new Date().toISOString();
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      await sb.from("ai_usage_logs").insert({ ...entry, created_at: now });
    } catch {
      // non-fatal telemetry
    }
    return;
  }

  try {
    await withLocalWrite((db) => {
      db.ai_usage_logs.unshift({
        id: crypto.randomUUID(),
        ...entry,
        created_at: now,
      });
      if (db.ai_usage_logs.length > 500) {
        db.ai_usage_logs = db.ai_usage_logs.slice(0, 500);
      }
    });
  } catch {
    // non-fatal
  }
}

export async function getAdminOverview() {
  const settings = await getPlatformSettings();
  const sb = getSupabaseAdmin();

  let surprises: SurpriseRecord[] = [];
  let aiLogs: AiUsageLog[] = [];

  if (sb) {
    const [sRes, lRes] = await Promise.all([
      sb.from("surprises").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("ai_usage_logs").select("*").order("created_at", { ascending: false }).limit(200),
    ]);
    surprises = (sRes.data || []) as SurpriseRecord[];
    aiLogs = (lRes.data || []) as AiUsageLog[];
  } else {
    const db = await readLocalDb();
    surprises = [...db.surprises].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    aiLogs = db.ai_usage_logs;
  }

  const adminSurprises = surprises.map(toAdminSurpriseItem);
  const totalSurprises = adminSurprises.length;
  const expiredSurprises = adminSurprises.filter((s) => s.is_expired || !s.is_active).length;
  const activeSurprises = totalSurprises - expiredSurprises;
  const totalViews = adminSurprises.reduce((sum, s) => sum + (s.view_count || 0), 0);

  const occasionBreakdown: Record<string, number> = {};
  for (const s of surprises) {
    occasionBreakdown[s.occasion] = (occasionBreakdown[s.occasion] || 0) + 1;
  }

  const aiByProvider: Record<string, number> = {};
  let aiSuccessCount = 0;
  let aiErrorCount = 0;
  for (const log of aiLogs) {
    aiByProvider[log.provider] = (aiByProvider[log.provider] || 0) + 1;
    if (log.success) aiSuccessCount++;
    else aiErrorCount++;
  }

  return {
    storageMode: getStorageMode(),
    stats: {
      totalSurprises,
      activeSurprises,
      expiredSurprises,
      totalViews,
      totalAiRequests: aiLogs.length,
      aiSuccessCount,
      aiErrorCount,
    },
    occasionBreakdown,
    aiByProvider,
    surprises: adminSurprises,
    recentAiLogs: aiLogs.slice(0, 40),
    settings,
  };
}

export async function saveUploadedImage(
  buffer: Buffer,
  filename: string,
  mime: string
): Promise<string> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "surprise-photos";
    let { error } = await sb.storage.from(bucket).upload(filename, buffer, {
      contentType: mime,
      cacheControl: "31536000",
      upsert: false,
    });

    // If the storage bucket hasn't been created yet, create it automatically and retry once
    if (error && /bucket not found/i.test(error.message)) {
      await sb.storage
        .createBucket(bucket, {
          public: true,
          fileSizeLimit: 5242880,
          allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        })
        .catch(() => {});
      const retry = await sb.storage.from(bucket).upload(filename, buffer, {
        contentType: mime,
        cacheControl: "31536000",
        upsert: false,
      });
      error = retry.error;
    }

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }
    const { data } = sb.storage.from(bucket).getPublicUrl(filename);
    return data.publicUrl;
  }

  await ensureLocalDirs();
  const safeName = path.basename(filename);
  await fs.writeFile(path.join(UPLOADS_DIR, safeName), buffer);
  return `/api/uploads/${safeName}`;
}

export async function readLocalUploadedImage(filename: string): Promise<Buffer | null> {
  const safeName = path.basename(filename);
  if (safeName !== filename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) return null;
  try {
    return await fs.readFile(path.join(UPLOADS_DIR, safeName));
  } catch {
    return null;
  }
}
