import { NextResponse } from "next/server";
import crypto from "crypto";
import { getStorageMode, saveUploadedImage } from "@/lib/db";
import { checkRateLimit, detectImageMime, getClientIp } from "@/lib/security";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`upload:${ip}`, 30, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait a bit before uploading again." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Image is too large. Maximum allowed size is 5 MB." },
      { status: 413 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectImageMime(buffer);

  if (!detected) {
    return NextResponse.json(
      { error: "Only valid JPG, PNG, or WebP images are supported." },
      { status: 415 }
    );
  }

  const filename = `loveone-${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${detected.ext}`;

  try {
    const url = await saveUploadedImage(buffer, filename, detected.mime);
    return NextResponse.json({
      url,
      mime: detected.mime,
      size: buffer.length,
      storage: getStorageMode(),
    });
  } catch (err) {
    console.error("[LOVEONE Upload Error]", err);
    return NextResponse.json(
      { error: "Could not save the uploaded photo. Please try again." },
      { status: 500 }
    );
  }
}
