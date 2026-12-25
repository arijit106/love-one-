import { NextResponse } from "next/server";
import {
  createSurpriseRecord,
  getPlatformSettings,
  getSurpriseBySlug,
  getSurprisesByTokenHashes,
  toCreatorSurpriseItem,
} from "@/lib/db";
import { getDefaultCustomization } from "@/lib/constants";
import {
  checkRateLimit,
  generateCreatorToken,
  generatePublicSlug,
  getClientIp,
  hashToken,
} from "@/lib/security";
import { createSurpriseSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const rawTokens = req.headers.get("x-creator-tokens")?.trim();
  if (!rawTokens) {
    return NextResponse.json({ surprises: [] });
  }

  let tokenList: string[] = [];
  try {
    const parsed = JSON.parse(rawTokens);
    if (Array.isArray(parsed)) {
      tokenList = parsed
        .filter((t): t is string => typeof t === "string" && t.length >= 16 && t.length <= 128)
        .slice(0, 100);
    }
  } catch {
    return NextResponse.json({ error: "Invalid creator token header." }, { status: 400 });
  }

  if (tokenList.length === 0) {
    return NextResponse.json({ surprises: [] });
  }

  const hashes = tokenList.map(hashToken);
  const rows = await getSurprisesByTokenHashes(hashes);
  return NextResponse.json({
    surprises: rows.map(toCreatorSurpriseItem),
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`create:${ip}`, 40, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many surprises created recently. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createSurpriseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please complete all required fields.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const settings = await getPlatformSettings();

  if (data.relationship === "Other" && !data.customRelationship?.trim()) {
    return NextResponse.json(
      { error: "Please specify your custom relationship." },
      { status: 400 }
    );
  }

  if (data.occasion === "Other" && !data.customOccasion?.trim()) {
    return NextResponse.json(
      { error: "Please tell us what you want to express for your custom occasion." },
      { status: 400 }
    );
  }

  // Generate collision-free random slug
  let publicSlug = generatePublicSlug(9);
  for (let i = 0; i < 4; i++) {
    const exists = await getSurpriseBySlug(publicSlug);
    if (!exists) break;
    publicSlug = generatePublicSlug(10);
  }

  const creatorToken = generateCreatorToken();
  const tokenHash = hashToken(creatorToken);

  const expiresAt =
    settings.default_expiration_days > 0
      ? new Date(Date.now() + settings.default_expiration_days * 24 * 60 * 60 * 1000).toISOString()
      : null;

  try {
    const created = await createSurpriseRecord(
      {
        public_slug: publicSlug,
        sender_name: data.senderName,
        sender_nickname: data.senderNickname || null,
        sender_email: data.senderEmail || null,
        recipient_name: data.recipientName,
        recipient_nickname: data.recipientNickname || null,
        relationship_details: data.relationshipDetails || null,
        relationship: data.relationship,
        custom_relationship: data.customRelationship || null,
        occasion: data.occasion,
        custom_occasion: data.customOccasion || null,
        emotions: data.emotions,
        language: data.language,
        message_length: data.messageLength,
        selected_message: data.selectedMessage,
        message_source: data.messageSource || "custom",
        recipient_image_url: data.recipientImageUrl || null,
        theme: data.theme,
        customization: data.customization || getDefaultCustomization(data.theme),
        music_enabled: data.musicEnabled,
        creator_token_hash: tokenHash,
        expires_at: expiresAt,
        is_active: true,
      },
      data.generatedMessages || []
    );

    return NextResponse.json(
      {
        surprise: toCreatorSurpriseItem(created),
        creatorToken, // stored privately on creator's device localStorage; never in URLs
        publicUrlPath: `/surprise/${created.public_slug}`,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    console.error("[LOVEONE Create Error]", msg);
    let userError = "Unable to save your surprise right now. Please try again.";
    if (/could not find the table|relation .* does not exist/i.test(msg)) {
      userError =
        "Database tables are not set up yet. Run supabase/schema.sql in your Supabase SQL Editor.";
    } else if (/invalid api key|jwt|unauthorized|signature/i.test(msg)) {
      userError =
        "Supabase credentials look invalid. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.";
    } else if (/row-level security|permission denied/i.test(msg)) {
      userError =
        "Supabase blocked saving the surprise. Make sure SUPABASE_SERVICE_ROLE_KEY is set on Vercel.";
    }
    return NextResponse.json({ error: userError }, { status: 500 });
  }
}
