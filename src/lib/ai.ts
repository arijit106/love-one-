import type { GeneratedNote, LanguageOption, MessageLength } from "./types";

export interface AiProviderStatus {
  configured: boolean;
  activeProvider: "gemini" | "openai" | null;
  model: string | null;
  availableProviders: ("gemini" | "openai")[];
}

export function getAiProviderStatus(): AiProviderStatus {
  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const available: ("gemini" | "openai")[] = [];
  if (geminiKey) available.push("gemini");
  if (openaiKey) available.push("openai");

  if (geminiKey) {
    return {
      configured: true,
      activeProvider: "gemini",
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
      availableProviders: available,
    };
  }

  if (openaiKey) {
    return {
      configured: true,
      activeProvider: "openai",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      availableProviders: available,
    };
  }

  return {
    configured: false,
    activeProvider: null,
    model: null,
    availableProviders: [],
  };
}

export interface GenerateNotesInput {
  senderName: string;
  senderNickname?: string;
  recipientName: string;
  recipientNickname?: string;
  relationship: string;
  customRelationship?: string;
  relationshipDetails?: string;
  occasion: string;
  customOccasion?: string;
  emotions: string[];
  language: LanguageOption;
  messageLength: MessageLength;
  customInstructions?: string;
  variationSeed?: number;
}

function getLengthGuidance(length: MessageLength): string {
  switch (length) {
    case "Short":
      return "2 to 3 heartfelt lines (approx. 30–55 words). Crisp, memorable, and deeply moving.";
    case "Medium":
      return "4 to 8 natural lines (approx. 80–145 words). Balanced warmth with specific emotional resonance.";
    case "Long":
      return "A heartfelt personal letter of 2 to 4 short paragraphs (approx. 180–280 words). Intimate, genuine, and evocative.";
  }
}

function getLanguageGuidance(language: LanguageOption): string {
  switch (language) {
    case "Bengali":
      return "Write ENTIRELY in natural, poetic Bengali script (বাংলা). Avoid awkward robotic translations; use authentic Bengali warmth and idioms.";
    case "Hindi":
      return "Write ENTIRELY in natural, heartfelt Hindi (Devanagari script — हिन्दी). Sound warm, genuine, and culturally authentic.";
    case "Bengali + English":
      return "Write in natural Banglish — a sweet, realistic mix of Bengali (written in Roman script or light Bangla words) and English, just like young people genuinely text and write cards to someone they care about.";
    case "Hindi + English":
      return "Write in natural Hinglish — a warm, realistic blend of Hindi (Roman script) and English that sounds deeply personal and human.";
    case "English":
    default:
      return "Write in warm, natural, lyrical English. Avoid clichés and generic greeting-card fluff.";
  }
}

function buildSystemPrompt(): string {
  return `You are LOVEONE, an empathetic, emotionally intelligent multilingual letter writer who helps real people express their deepest feelings to someone special.

STRICT SAFETY & QUALITY RULES:
1. NEVER use romantic expressions, flirting, or romantic love tropes for parents (Mother, Father), siblings (Sister, Brother), family members, or ordinary friends/best friends unless the user explicitly states a romantic context in custom instructions.
2. For Proposal messages ("Propose Him/Her"): be deeply respectful, sincere, tender, and NEVER pressure, guilt, or demand an answer. Leave gracious room for their feelings.
3. For Apology messages ("Say Sorry"): take genuine responsibility, avoid excuses or gaslighting, honor the recipient's feelings, and express humble care.
4. For Mother's Day & Father's Day: emphasize unconditional affection, quiet gratitude, respect, and appreciation for their presence and sacrifices.
5. Respect the exact requested language strictly.
6. NEVER generate inappropriate, sexually explicit, hateful, manipulative, or offensive content.
7. Sound unmistakably human, specific, and heartfelt — avoid generic repetitive lines like "You are a beacon of light" or "In the tapestry of life."
8. Naturally weave in the recipient's name (and optional nickname/relationship details) without over-repeating it.
9. Do NOT include "Dear [Name]," headers or "With love, [Sender]" sign-offs inside the note body — our card template adds those automatically! Write just the inner heartfelt message itself.
10. Return ONLY valid JSON matching this exact schema:
{
  "notes": [
    { "title": "Short 2-4 word poetic title", "tone": "Primary emotional angle", "body": "The full personalized message text" },
    { "title": "...", "tone": "...", "body": "..." },
    { "title": "...", "tone": "...", "body": "..." }
  ]
}
Provide EXACTLY 3 distinctly different variations (e.g., different openings, imagery, pacing, and emotional nuances).`;
}

function buildUserPrompt(input: GenerateNotesInput): string {
  const relationshipLabel =
    input.relationship === "Other" && input.customRelationship
      ? input.customRelationship
      : input.relationship;

  const occasionLabel =
    input.occasion === "Other" && input.customOccasion
      ? `Custom Occasion: ${input.customOccasion}`
      : input.occasion;

  return `Create 3 unique, personalized surprise messages for:
- Sender Name: ${input.senderName}${input.senderNickname ? ` (nickname: ${input.senderNickname})` : ""}
- Recipient Name: ${input.recipientName}${input.recipientNickname ? ` (nickname: ${input.recipientNickname})` : ""}
- Relationship to Recipient: ${relationshipLabel}
- Occasion / Purpose: ${occasionLabel}
- Desired Emotions: ${input.emotions.join(", ")}
- Language Requirement: ${getLanguageGuidance(input.language)}
- Length Requirement: ${getLengthGuidance(input.messageLength)}
${input.relationshipDetails ? `- Special Details / Memories: ${input.relationshipDetails}` : ""}
${input.customInstructions ? `- Extra Creator Instructions: ${input.customInstructions}` : ""}
${input.variationSeed ? `- Freshness Seed: #${input.variationSeed} (make these angles completely fresh and different from earlier drafts)` : ""}

Remember: return ONLY the JSON object with exactly 3 notes.`;
}

function parseNotesFromText(raw: string): GeneratedNote[] {
  const trimmed = raw.trim();
  const jsonStart = trimmed.indexOf("{");
  const jsonEnd = trimmed.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error("AI response did not contain valid JSON.");
  }
  const jsonStr = trimmed.slice(jsonStart, jsonEnd + 1);
  const parsed = JSON.parse(jsonStr) as {
    notes?: { title?: string; tone?: string; body?: string }[];
  };

  if (!Array.isArray(parsed.notes) || parsed.notes.length === 0) {
    throw new Error("AI response returned no notes.");
  }

  return parsed.notes
    .filter((n) => typeof n?.body === "string" && n.body.trim().length > 0)
    .slice(0, 3)
    .map((n, idx) => ({
      id: `note-${Date.now()}-${idx}`,
      title: (n.title || `Note ${idx + 1}`).trim(),
      tone: (n.tone || "Heartfelt").trim(),
      body: n.body!.trim(),
    }));
}

async function callGeminiWithModel(
  input: GenerateNotesInput,
  model: string,
  apiKey: string
): Promise<{ ok: true; notes: GeneratedNote[] } | { ok: false; status: number; errText: string }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildSystemPrompt() }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: buildUserPrompt(input) }],
        },
      ],
      generationConfig: {
        temperature: 0.92,
        topP: 0.95,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error(`[LOVEONE Gemini Error ${res.status} on ${model}]`, errText.slice(0, 400));
    return { ok: false, status: res.status, errText };
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const notes = parseNotesFromText(text);
  if (notes.length < 3) {
    throw new Error("AI returned fewer than 3 complete notes. Please try regenerating.");
  }
  return { ok: true, notes };
}

async function callGemini(
  input: GenerateNotesInput,
  preferredModel: string
): Promise<{ model: string; notes: GeneratedNote[] }> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)!.trim();
  const candidates = Array.from(
    new Set([
      preferredModel,
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-3.0-flash",
      "gemini-2.5-flash-lite",
      "gemini-2.5-flash",
    ])
  );

  let lastStatus = 500;
  let lastErrText = "";
  for (const model of candidates) {
    // Up to 2 attempts on the preferred model if Gemini returns a transient 503 spike
    const maxAttempts = model === preferredModel ? 2 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const result = await callGeminiWithModel(input, model, apiKey);
      if (result.ok) {
        return { model, notes: result.notes };
      }
      lastStatus = result.status;
      lastErrText = result.errText;

      // Never retry auth/bad-request failures
      if (result.status === 400 || result.status === 401 || result.status === 403) {
        throw new Error(`Gemini API error (${lastStatus}): ${lastErrText.slice(0, 220)}`);
      }

      // Brief backoff before retrying same model on transient 503/500/504
      if (attempt < maxAttempts && (result.status === 503 || result.status === 500 || result.status === 504)) {
        await new Promise((r) => setTimeout(r, 900));
        continue;
      }
      break;
    }
  }

  throw new Error(`Gemini API error (${lastStatus}): ${lastErrText.slice(0, 220)}`);
}

async function callOpenAI(input: GenerateNotesInput, model: string): Promise<GeneratedNote[]> {
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.92,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: buildUserPrompt(input) },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error(`[LOVEONE OpenAI Error ${res.status}]`, errText.slice(0, 400));
    throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content || "";
  const notes = parseNotesFromText(text);
  if (notes.length < 3) {
    throw new Error("AI returned fewer than 3 complete notes. Please try regenerating.");
  }
  return notes;
}

export async function generatePersonalizedNotes(input: GenerateNotesInput): Promise<{
  provider: "gemini" | "openai";
  model: string;
  notes: GeneratedNote[];
}> {
  const status = getAiProviderStatus();
  if (!status.configured || !status.activeProvider || !status.model) {
    throw new Error("AI_NOT_CONFIGURED");
  }

  if (status.activeProvider === "gemini") {
    const result = await callGemini(input, status.model);
    return { provider: "gemini", model: result.model, notes: result.notes };
  }

  const notes = await callOpenAI(input, status.model);
  return { provider: "openai", model: status.model, notes };
}
