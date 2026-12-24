import { NextResponse } from "next/server";
import { getAiProviderStatus, generatePersonalizedNotes } from "@/lib/ai";
import { logAiUsage } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { generateNotesSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const status = getAiProviderStatus();
  return NextResponse.json({
    configured: status.configured,
    activeProvider: status.activeProvider,
    model: status.model,
    availableProviders: status.availableProviders,
  });
}

export async function POST(req: Request) {
  const status = getAiProviderStatus();
  if (!status.configured) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "AI message generation is not configured yet. Add GEMINI_API_KEY or OPENAI_API_KEY to your environment variables (.env.local) to enable live AI generation, or write your own heartfelt note below.",
        providers: ["gemini", "openai"],
      },
      { status: 503 }
    );
  }

  const limitPerHour = Math.max(5, Number(process.env.AI_RATE_LIMIT_PER_HOUR) || 20);
  const ip = getClientIp(req);
  const rl = checkRateLimit(`ai:${ip}`, limitPerHour, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        configured: true,
        error: `You've reached the hourly AI generation limit. Please try again in about ${Math.ceil(rl.resetInSec / 60)} minute(s), or edit/write your own message.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = generateNotesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please complete all required fields first.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  try {
    const result = await generatePersonalizedNotes(input);
    await logAiUsage({
      provider: result.provider,
      model: result.model,
      occasion: input.occasion,
      relationship: input.relationship,
      language: input.language,
      message_length: input.messageLength,
      success: true,
      error_code: null,
    });

    return NextResponse.json({
      configured: true,
      provider: result.provider,
      model: result.model,
      notes: result.notes,
      remainingQuota: rl.remaining,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown AI generation error";
    await logAiUsage({
      provider: status.activeProvider || "gemini",
      model: status.model,
      occasion: input.occasion,
      relationship: input.relationship,
      language: input.language,
      message_length: input.messageLength,
      success: false,
      error_code: message.slice(0, 80),
    });

    let userError =
      "We couldn't generate notes right now. Please check your AI API key/quota or try again in a moment.";
    if (/\(401\)|\(403\)|API_KEY_INVALID/i.test(message)) {
      userError =
        "Your AI API key looks invalid or unauthorized. Please verify GEMINI_API_KEY / OPENAI_API_KEY in .env.local and restart the server.";
    } else if (/\(404\)|not found/i.test(message)) {
      userError =
        "The configured AI model name was not found. Try setting GEMINI_MODEL=gemini-3.5-flash-lite (or OPENAI_MODEL=gpt-4o-mini) in .env.local.";
    } else if (/\(503\)|UNAVAILABLE|high demand/i.test(message)) {
      userError =
        "Gemini is experiencing a temporary high-demand spike right now. Your API key is fine — please tap 'Generate with AI' again in a few seconds.";
    } else if (/\(429\)|quota|rate/i.test(message)) {
      userError =
        "Your AI provider quota or rate limit was reached. Please wait a minute or check billing/quota on your AI provider dashboard.";
    }

    return NextResponse.json(
      {
        configured: true,
        error: userError,
      },
      { status: 502 }
    );
  }
}
