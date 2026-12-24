import { NextResponse } from "next/server";
import {
  deleteSurpriseBySlug,
  getSurpriseBySlug,
  incrementSurpriseView,
  toCreatorSurpriseItem,
  toPublicSurprise,
  updateSurpriseBySlug,
} from "@/lib/db";
import { hashToken, isAdminAuthorized, timingSafeEqualStr } from "@/lib/security";
import { updateSurpriseSchema } from "@/lib/validation";

export const runtime = "nodejs";

function isCreatorOrAdmin(req: Request, storedHash: string): boolean {
  if (isAdminAuthorized(req)) return true;
  const token = req.headers.get("x-creator-token")?.trim();
  if (!token) return false;
  return timingSafeEqualStr(hashToken(token), storedHash);
}

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-zA-Z0-9_-]{4,24}$/.test(slug)) {
    return NextResponse.json({ error: "Invalid surprise link." }, { status: 400 });
  }

  const record = await getSurpriseBySlug(slug);
  if (!record || !record.is_active) {
    return NextResponse.json({ error: "Surprise not found." }, { status: 404 });
  }

  const url = new URL(req.url);
  const forEdit = url.searchParams.get("edit") === "1";
  if (forEdit) {
    if (!isCreatorOrAdmin(req, record.creator_token_hash)) {
      return NextResponse.json({ error: "Unauthorized to edit this surprise." }, { status: 403 });
    }
    return NextResponse.json({ surprise: toCreatorSurpriseItem(record) });
  }

  const trackView = url.searchParams.get("view") === "1";
  if (trackView) {
    await incrementSurpriseView(slug).catch(() => {});
  }

  return NextResponse.json({ surprise: toPublicSurprise(record) });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const record = await getSurpriseBySlug(slug);
  if (!record) {
    return NextResponse.json({ error: "Surprise not found." }, { status: 404 });
  }

  if (!isCreatorOrAdmin(req, record.creator_token_hash)) {
    return NextResponse.json(
      { error: "Unauthorized. Only the creator can edit this surprise." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateSurpriseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update fields." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const updated = await updateSurpriseBySlug(slug, {
    ...(d.senderName !== undefined ? { sender_name: d.senderName } : {}),
    ...(d.senderNickname !== undefined ? { sender_nickname: d.senderNickname || null } : {}),
    ...(d.recipientName !== undefined ? { recipient_name: d.recipientName } : {}),
    ...(d.recipientNickname !== undefined ? { recipient_nickname: d.recipientNickname || null } : {}),
    ...(d.relationshipDetails !== undefined
      ? { relationship_details: d.relationshipDetails || null }
      : {}),
    ...(d.relationship !== undefined ? { relationship: d.relationship } : {}),
    ...(d.customRelationship !== undefined
      ? { custom_relationship: d.customRelationship || null }
      : {}),
    ...(d.occasion !== undefined ? { occasion: d.occasion } : {}),
    ...(d.customOccasion !== undefined ? { custom_occasion: d.customOccasion || null } : {}),
    ...(d.emotions !== undefined ? { emotions: d.emotions } : {}),
    ...(d.language !== undefined ? { language: d.language } : {}),
    ...(d.messageLength !== undefined ? { message_length: d.messageLength } : {}),
    ...(d.selectedMessage !== undefined ? { selected_message: d.selectedMessage } : {}),
    ...(d.messageSource !== undefined ? { message_source: d.messageSource } : {}),
    ...(d.recipientImageUrl !== undefined
      ? { recipient_image_url: d.recipientImageUrl || null }
      : {}),
    ...(d.theme !== undefined ? { theme: d.theme } : {}),
    ...(d.customization !== undefined ? { customization: d.customization } : {}),
    ...(d.musicEnabled !== undefined ? { music_enabled: d.musicEnabled } : {}),
  });

  if (!updated) {
    return NextResponse.json({ error: "Failed to update surprise." }, { status: 500 });
  }

  return NextResponse.json({ surprise: toCreatorSurpriseItem(updated) });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const record = await getSurpriseBySlug(slug);
  if (!record) {
    return NextResponse.json({ error: "Surprise not found." }, { status: 404 });
  }

  if (!isCreatorOrAdmin(req, record.creator_token_hash)) {
    return NextResponse.json(
      { error: "Unauthorized. Only the creator can delete this surprise." },
      { status: 403 }
    );
  }

  const ok = await deleteSurpriseBySlug(slug);
  if (!ok) {
    return NextResponse.json({ error: "Failed to delete surprise." }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
