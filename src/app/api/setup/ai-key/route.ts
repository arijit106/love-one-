import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { z } from "zod";
import { getAiProviderStatus } from "@/lib/ai";

export const runtime = "nodejs";

const saveKeySchema = z.object({
  provider: z.enum(["gemini", "openai"]),
  apiKey: z.string().trim().min(12, "API key looks too short.").max(300),
});

function isLoopbackRequest(req: Request): boolean {
  const host = (req.headers.get("host") || "").toLowerCase();
  return (
    host.startsWith("localhost:") ||
    host === "localhost" ||
    host.startsWith("127.0.0.1:") ||
    host === "127.0.0.1" ||
    host.startsWith("[::1]:") ||
    host === "[::1]"
  );
}

export async function POST(req: Request) {
  // Only allow writing .env.local from a local development machine
  if (process.env.NODE_ENV === "production" || !isLoopbackRequest(req)) {
    return NextResponse.json(
      {
        error:
          "For security, API keys can only be saved from this form in local development. Set GEMINI_API_KEY or OPENAI_API_KEY in your hosting environment variables instead.",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = saveKeySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid API key." },
      { status: 400 }
    );
  }

  const { provider, apiKey } = parsed.data;
  if (/[\r\n]/.test(apiKey)) {
    return NextResponse.json({ error: "Invalid characters in API key." }, { status: 400 });
  }

  const envVar = provider === "gemini" ? "GEMINI_API_KEY" : "OPENAI_API_KEY";
  const envPath = path.join(process.cwd(), ".env.local");

  try {
    let content = "";
    try {
      content = await fs.readFile(envPath, "utf-8");
    } catch {
      content = "# LOVEONE Local Environment Configuration\n";
    }

    const lineRegex = new RegExp(`^${envVar}=.*$`, "m");
    if (lineRegex.test(content)) {
      content = content.replace(lineRegex, `${envVar}=${apiKey}`);
    } else {
      content = `${content.trimEnd()}\n${envVar}=${apiKey}\n`;
    }

    await fs.writeFile(envPath, content, "utf-8");

    // Apply immediately to the running dev process so user doesn't have to restart
    process.env[envVar] = apiKey;

    const status = getAiProviderStatus();
    return NextResponse.json({
      saved: true,
      configured: status.configured,
      activeProvider: status.activeProvider,
      model: status.model,
    });
  } catch (err) {
    console.error("[LOVEONE Setup Key Error]", err);
    return NextResponse.json(
      { error: "Could not save key to .env.local. Please edit the file manually." },
      { status: 500 }
    );
  }
}
