import { z } from "zod";

const themeIds = [
  "romantic-pink",
  "red-love",
  "purple-dreams",
  "elegant-black",
  "soft-cream",
  "floral-garden",
  "birthday-celebration",
  "friendship-fun",
  "mothers-day",
  "fathers-day",
  "proposal-special",
  "apology-special",
] as const;

export const customizationSchema = z.object({
  bgTint: z.string().max(120).optional().default(""),
  accentColor: z.string().max(40).optional().default(""),
  fontStyle: z.enum(["serif", "script", "sans", "rounded"]).default("serif"),
  photoFrame: z.enum(["arch", "polaroid", "circle", "soft-square", "heart"]).default("arch"),
  animation: z.enum(["hearts", "flowers", "sparkles", "confetti", "minimal"]).default("hearts"),
  cardStyle: z.enum(["letter", "glass", "parchment", "keepsake"]).default("letter"),
  musicMood: z.enum(["piano", "dreamy", "musicbox"]).default("piano"),
  showDecorations: z.boolean().default(true),
});

export const generateNotesSchema = z.object({
  senderName: z.string().trim().min(1, "Sender name is required").max(80),
  senderNickname: z.string().trim().max(60).optional().default(""),
  recipientName: z.string().trim().min(1, "Recipient name is required").max(80),
  recipientNickname: z.string().trim().max(60).optional().default(""),
  relationship: z.string().trim().min(1, "Relationship is required").max(60),
  customRelationship: z.string().trim().max(80).optional().default(""),
  relationshipDetails: z.string().trim().max(400).optional().default(""),
  occasion: z.string().trim().min(1, "Occasion is required").max(80),
  customOccasion: z.string().trim().max(160).optional().default(""),
  emotions: z.array(z.string().trim().min(1).max(40)).min(1, "Pick at least one emotion").max(6),
  language: z.enum(["Bengali", "English", "Hindi", "Bengali + English", "Hindi + English"]),
  messageLength: z.enum(["Short", "Medium", "Long"]),
  customInstructions: z.string().trim().max(400).optional().default(""),
  variationSeed: z.number().int().min(0).max(999999).optional().default(0),
});

export const createSurpriseSchema = z.object({
  senderName: z.string().trim().min(1, "Sender name is required").max(80),
  senderNickname: z.string().trim().max(60).optional().nullable(),
  senderEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(120)
    .optional()
    .nullable()
    .or(z.literal("")),
  recipientName: z.string().trim().min(1, "Recipient name is required").max(80),
  recipientNickname: z.string().trim().max(60).optional().nullable(),
  relationshipDetails: z.string().trim().max(400).optional().nullable(),
  relationship: z.string().trim().min(1, "Relationship is required").max(60),
  customRelationship: z.string().trim().max(80).optional().nullable(),
  occasion: z.string().trim().min(1, "Occasion is required").max(80),
  customOccasion: z.string().trim().max(160).optional().nullable(),
  emotions: z.array(z.string().trim().min(1).max(40)).min(1).max(8),
  language: z.enum(["Bengali", "English", "Hindi", "Bengali + English", "Hindi + English"]),
  messageLength: z.enum(["Short", "Medium", "Long"]),
  selectedMessage: z.string().trim().min(5, "Please select or write a message").max(4000),
  messageSource: z.enum(["ai", "custom", "hybrid"]).optional().default("custom"),
  recipientImageUrl: z
    .string()
    .trim()
    .max(600)
    .refine(
      (val) => !val || val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      "Invalid image URL"
    )
    .optional()
    .nullable()
    .or(z.literal("")),
  theme: z.enum(themeIds).default("romantic-pink"),
  customization: customizationSchema.optional(),
  musicEnabled: z.boolean().default(true),
  generatedMessages: z.array(z.string().trim().max(4000)).max(6).optional().default([]),
});

export const updateSurpriseSchema = createSurpriseSchema.partial();

export const adminSettingsSchema = z.object({
  default_expiration_days: z.number().int().min(1).max(3650),
  disabled_themes: z.array(z.enum(themeIds)).max(12),
  disabled_occasions: z.array(z.string().trim().max(80)).max(20),
});
