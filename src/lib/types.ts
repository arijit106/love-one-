export type LanguageOption =
  | "Bengali"
  | "English"
  | "Hindi"
  | "Bengali + English"
  | "Hindi + English";

export type MessageLength = "Short" | "Medium" | "Long";

export type FontStyle = "serif" | "script" | "sans" | "rounded";

export type PhotoFrameStyle = "arch" | "polaroid" | "circle" | "soft-square" | "heart";

export type AnimationStyle = "hearts" | "flowers" | "sparkles" | "confetti" | "minimal";

export type CardStyle = "letter" | "glass" | "parchment" | "keepsake";

export type MusicMood = "piano" | "dreamy" | "musicbox";

export type ThemeId =
  | "romantic-pink"
  | "red-love"
  | "purple-dreams"
  | "elegant-black"
  | "soft-cream"
  | "floral-garden"
  | "birthday-celebration"
  | "friendship-fun"
  | "mothers-day"
  | "fathers-day"
  | "proposal-special"
  | "apology-special";

export interface SurpriseCustomization {
  bgTint?: string;
  accentColor?: string;
  fontStyle: FontStyle;
  photoFrame: PhotoFrameStyle;
  animation: AnimationStyle;
  cardStyle: CardStyle;
  musicMood: MusicMood;
  showDecorations: boolean;
}

export interface SurpriseRecord {
  id: string;
  public_slug: string;
  sender_name: string;
  sender_nickname?: string | null;
  sender_email?: string | null;
  recipient_name: string;
  recipient_nickname?: string | null;
  relationship_details?: string | null;
  relationship: string;
  custom_relationship?: string | null;
  occasion: string;
  custom_occasion?: string | null;
  emotions: string[];
  language: LanguageOption;
  message_length: MessageLength;
  selected_message: string;
  message_source?: "ai" | "custom" | "hybrid";
  recipient_image_url?: string | null;
  theme: ThemeId;
  customization: SurpriseCustomization;
  music_enabled: boolean;
  creator_token_hash: string;
  view_count: number;
  created_at: string;
  updated_at: string;
  expires_at?: string | null;
  is_active: boolean;
}

/** Public-safe projection returned to recipient surprise pages */
export interface PublicSurprise {
  public_slug: string;
  sender_name: string;
  sender_nickname?: string | null;
  recipient_name: string;
  recipient_nickname?: string | null;
  relationship: string;
  custom_relationship?: string | null;
  occasion: string;
  custom_occasion?: string | null;
  emotions: string[];
  language: LanguageOption;
  selected_message: string;
  recipient_image_url?: string | null;
  theme: ThemeId;
  customization: SurpriseCustomization;
  music_enabled: boolean;
  created_at: string;
  expires_at?: string | null;
  is_active: boolean;
  is_expired: boolean;
}

/** Creator dashboard item (safe subset, authorized by private device token) */
export interface CreatorSurpriseItem extends PublicSurprise {
  id: string;
  relationship_details?: string | null;
  message_length: MessageLength;
  message_source?: "ai" | "custom" | "hybrid";
  view_count: number;
  updated_at: string;
}

/** Admin overview surprise row (no private email or token hash) */
export interface AdminSurpriseItem {
  id: string;
  public_slug: string;
  sender_name: string;
  recipient_name: string;
  relationship: string;
  occasion: string;
  language: LanguageOption;
  theme: ThemeId;
  has_photo: boolean;
  view_count: number;
  created_at: string;
  expires_at?: string | null;
  is_active: boolean;
  is_expired: boolean;
}

export interface SurpriseMessageHistory {
  id: string;
  surprise_id: string;
  message_content: string;
  generation_type: "ai" | "custom" | "hybrid";
  created_at: string;
}

export interface AiUsageLog {
  id: string;
  provider: "gemini" | "openai";
  model?: string | null;
  occasion: string;
  relationship: string;
  language: string;
  message_length: string;
  success: boolean;
  error_code?: string | null;
  created_at: string;
}

export interface PlatformSettings {
  default_expiration_days: number;
  disabled_themes: ThemeId[];
  disabled_occasions: string[];
  updated_at: string;
}

export interface GeneratedNote {
  id: string;
  title: string;
  tone: string;
  body: string;
}

export interface DraftWizardState {
  step: number;
  senderName: string;
  senderNickname: string;
  senderEmail: string;
  recipientName: string;
  recipientNickname: string;
  recipientImageUrl: string;
  relationshipDetails: string;
  relationship: string;
  customRelationship: string;
  occasion: string;
  customOccasion: string;
  emotions: string[];
  language: LanguageOption;
  messageLength: MessageLength;
  customInstructions: string;
  generatedNotes: GeneratedNote[];
  selectedMessage: string;
  messageSource: "ai" | "custom" | "hybrid";
  theme: ThemeId;
  themeManuallyOverridden: boolean;
  customization: SurpriseCustomization;
  musicEnabled: boolean;
}
