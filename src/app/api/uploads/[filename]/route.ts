import { NextResponse } from "next/server";
import { readLocalUploadedImage } from "@/lib/db";
import { detectImageMime } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const buffer = await readLocalUploadedImage(filename);
  if (!buffer) {
    return new NextResponse("Not found", { status: 404 });
  }

  const detected = detectImageMime(buffer);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": detected?.mime || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
