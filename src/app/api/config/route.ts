import { NextResponse } from "next/server";
import { getAiProviderStatus } from "@/lib/ai";
import { getPlatformSettings, getStorageMode } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const settings = await getPlatformSettings();
  const ai = getAiProviderStatus();
  const adminConfigured = Boolean(
    process.env.ADMIN_SECRET?.trim() &&
      process.env.ADMIN_SECRET.trim() !== "change-this-to-a-strong-random-secret"
  );

  return NextResponse.json({
    storageMode: getStorageMode(),
    aiConfigured: ai.configured,
    aiProvider: ai.activeProvider,
    adminConfigured,
    settings,
  });
}
