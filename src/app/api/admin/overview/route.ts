import { NextResponse } from "next/server";
import { getAdminOverview } from "@/lib/db";
import { getAiProviderStatus } from "@/lib/ai";
import { isAdminAuthorized } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const secretConfigured = Boolean(
    process.env.ADMIN_SECRET?.trim() &&
      process.env.ADMIN_SECRET.trim() !== "change-this-to-a-strong-random-secret"
  );
  if (!secretConfigured) {
    return NextResponse.json(
      {
        configured: false,
        error: "Set a strong ADMIN_SECRET in .env.local to unlock the Admin Panel.",
      },
      { status: 503 }
    );
  }

  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ configured: true, error: "Invalid admin passphrase." }, { status: 401 });
  }

  const overview = await getAdminOverview();
  return NextResponse.json({
    configured: true,
    aiStatus: getAiProviderStatus(),
    ...overview,
  });
}
