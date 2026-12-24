import { NextResponse } from "next/server";
import { deleteSurpriseBySlug } from "@/lib/db";
import { isAdminAuthorized } from "@/lib/security";

export const runtime = "nodejs";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { slug } = await context.params;
  const deleted = await deleteSurpriseBySlug(slug);
  if (!deleted) {
    return NextResponse.json({ error: "Surprise not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
