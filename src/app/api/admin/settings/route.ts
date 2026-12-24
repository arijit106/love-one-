import { NextResponse } from "next/server";
import { updatePlatformSettings } from "@/lib/db";
import { isAdminAuthorized } from "@/lib/security";
import { adminSettingsSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(req: Request) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings." },
      { status: 400 }
    );
  }

  const updated = await updatePlatformSettings(parsed.data);
  return NextResponse.json({ settings: updated });
}
