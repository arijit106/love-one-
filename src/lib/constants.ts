import type {
  AnimationStyle,
  CardStyle,
  FontStyle,
  LanguageOption,
  MessageLength,
  MusicMood,
  PhotoFrameStyle,
  SurpriseCustomization,
  ThemeId,
} from "./types";

export interface RelationshipOption {
  id: string;
  label: string;
  emoji: string;
  tagline: string;
  familyOrPlatonic: boolean;
}

export const RELATIONSHIPS: RelationshipOption[] = [
  { id: "Girlfriend", label: "Girlfriend", emoji: "💕", tagline: "Your favorite person", familyOrPlatonic: false },
  { id: "Boyfriend", label: "Boyfriend", emoji: "💙", tagline: "Your safe place", familyOrPlatonic: false },
  { id: "Wife", label: "Wife", emoji: "💍", tagline: "Your forever partner", familyOrPlatonic: false },
  { id: "Husband", label: "Husband", emoji: "🤍", tagline: "Your home & heart", familyOrPlatonic: false },
  { id: "Crush", label: "Crush", emoji: "🌸", tagline: "The spark in your day", familyOrPlatonic: false },
  { id: "Mother", label: "Mother", emoji: "🌺", tagline: "Your first love & strength", familyOrPlatonic: true },
  { id: "Father", label: "Father", emoji: "🛡️", tagline: "Your lifelong hero", familyOrPlatonic: true },
  { id: "Sister", label: "Sister", emoji: "🎀", tagline: "Your built-in bestie", familyOrPlatonic: true },
  { id: "Brother", label: "Brother", emoji: "🤝", tagline: "Your partner in crime", familyOrPlatonic: true },
  { id: "Best Friend", label: "Best Friend", emoji: "🫂", tagline: "Your chosen family", familyOrPlatonic: true },
  { id: "Friend", label: "Friend", emoji: "✨", tagline: "A bright soul in your life", familyOrPlatonic: true },
  { id: "Family Member", label: "Family Member", emoji: "🏡", tagline: "Warmth & shared roots", familyOrPlatonic: true },
  { id: "Other", label: "Other", emoji: "💌", tagline: "Someone uniquely special", familyOrPlatonic: true },
];

export interface OccasionOption {
  id: string;
  label: string;
  emoji: string;
  description: string;
  recommendedTheme: ThemeId;
  closingHeading: string;
  closingSubtitle: string;
  accentGradient: string;
}

export const OCCASIONS: OccasionOption[] = [
  {
    id: "Express My Love",
    label: "Express My Love",
    emoji: "❤️",
    description: "Tell them how deeply they mean to you.",
    recommendedTheme: "red-love",
    closingHeading: "You are deeply loved. Always remember that. ❤️",
    closingSubtitle: "Every ordinary day feels softer because you are in it.",
    accentGradient: "from-rose-500 to-pink-600",
  },
  {
    id: "Propose Him/Her",
    label: "Propose Him/Her",
    emoji: "💍",
    description: "Ask a heartfelt question with grace & warmth.",
    recommendedTheme: "proposal-special",
    closingHeading: "No rush, no pressure — just my honest heart. 💍",
    closingSubtitle: "Whatever your answer is, getting to know you has been truly wonderful.",
    accentGradient: "from-fuchsia-600 to-rose-500",
  },
  {
    id: "Say Sorry",
    label: "Say Sorry",
    emoji: "🥺",
    description: "Offer a sincere, gentle apology from the heart.",
    recommendedTheme: "apology-special",
    closingHeading: "I truly value you and hope we can heal together. 🤍",
    closingSubtitle: "Take all the time you need. I'm always here to listen.",
    accentGradient: "from-slate-600 to-indigo-500",
  },
  {
    id: "Make Someone Feel Special",
    label: "Make Someone Feel Special",
    emoji: "💕",
    description: "Remind them how extraordinary they are.",
    recommendedTheme: "romantic-pink",
    closingHeading: "You are special. Never forget that. 💕",
    closingSubtitle: "The world is genuinely brighter simply because you're here.",
    accentGradient: "from-pink-500 to-rose-400",
  },
  {
    id: "Mother's Day Wish",
    label: "Mother's Day Wish",
    emoji: "🌸",
    description: "Celebrate her endless love, sacrifice & grace.",
    recommendedTheme: "mothers-day",
    closingHeading: "Thank you for being my home and my strength, always. 🌸",
    closingSubtitle: "No words could ever repay your kindness, but I'll never stop trying.",
    accentGradient: "from-pink-400 to-amber-400",
  },
  {
    id: "Father's Day Wish",
    label: "Father's Day Wish",
    emoji: "💙",
    description: "Honor his quiet strength, wisdom & support.",
    recommendedTheme: "fathers-day",
    closingHeading: "Thank you for always standing beside me. 💙",
    closingSubtitle: "I'm proud every single day to call you my guiding light.",
    accentGradient: "from-sky-600 to-blue-700",
  },
  {
    id: "Birthday Wish",
    label: "Birthday Wish",
    emoji: "🎂",
    description: "Make their new year unforgettable & joyful.",
    recommendedTheme: "birthday-celebration",
    closingHeading: "Happy Birthday! May this year be your brightest yet. 🎂✨",
    closingSubtitle: "Keep smiling, keep dreaming, and soak up every golden moment.",
    accentGradient: "from-amber-500 to-rose-500",
  },
  {
    id: "Anniversary Wish",
    label: "Anniversary Wish",
    emoji: "💑",
    description: "Celebrate your story, memories & forever ahead.",
    recommendedTheme: "purple-dreams",
    closingHeading: "Here's to every memory behind us & forever ahead. 🥂",
    closingSubtitle: "Thank you for choosing me, again and again.",
    accentGradient: "from-purple-600 to-rose-500",
  },
  {
    id: "Friendship Message",
    label: "Friendship Message",
    emoji: "🫂",
    description: "Celebrate laughter, loyalty & shared chaos.",
    recommendedTheme: "friendship-fun",
    closingHeading: "Thank you for being the kind of friend everyone wishes for. 🫂",
    closingSubtitle: "Life's best stories are always the ones with you in them.",
    accentGradient: "from-teal-500 to-amber-400",
  },
  {
    id: "Missing You",
    label: "Missing You",
    emoji: "💔",
    description: "Bridge the distance with a warm reminder.",
    recommendedTheme: "purple-dreams",
    closingHeading: "Distance only reminds me how much you matter. 🌙",
    closingSubtitle: "Counting the moments until I get to see you again.",
    accentGradient: "from-indigo-500 to-purple-600",
  },
  {
    id: "Thank You",
    label: "Thank You",
    emoji: "🙏",
    description: "Express genuine gratitude that stays with them.",
    recommendedTheme: "soft-cream",
    closingHeading: "From the bottom of my heart — thank you. ✨",
    closingSubtitle: "Your kindness left a mark I will always carry with me.",
    accentGradient: "from-amber-500 to-orange-400",
  },
  {
    id: "Congratulations",
    label: "Congratulations",
    emoji: "🎉",
    description: "Cheer loud for their milestone or big win.",
    recommendedTheme: "birthday-celebration",
    closingHeading: "So proud of you — you truly earned every bit of this! 🎉",
    closingSubtitle: "This is just the beginning of amazing things ahead.",
    accentGradient: "from-emerald-500 to-amber-500",
  },
  {
    id: "Festival Wishes",
    label: "Festival Wishes",
    emoji: "🌷",
    description: "Send warm blessings & festive light.",
    recommendedTheme: "floral-garden",
    closingHeading: "Wishing you warmth, joy, and endless blessings. 🌷✨",
    closingSubtitle: "May this celebration fill your home with peace and laughter.",
    accentGradient: "from-orange-400 to-rose-500",
  },
  {
    id: "Just Because",
    label: "Just Because",
    emoji: "💌",
    description: "No occasion needed — just wanted to smile together.",
    recommendedTheme: "floral-garden",
    closingHeading: "No special reason needed — just wanted you to smile. 💌",
    closingSubtitle: "Hope this little surprise brightens your whole day.",
    accentGradient: "from-rose-400 to-amber-400",
  },
  {
    id: "Other",
    label: "Other",
    emoji: "✨",
    description: "Create a custom occasion in your own words.",
    recommendedTheme: "elegant-black",
    closingHeading: "You are genuinely unforgettable. Never forget that. ✨",
    closingSubtitle: "Thank you for being exactly who you are.",
    accentGradient: "from-rosewood-700 to-amber-500",
  },
];

export const EMOTIONS = [
  { id: "Romantic", label: "Romantic", emoji: "💘" },
  { id: "Emotional", label: "Emotional", emoji: "🥹" },
  { id: "Heart-touching", label: "Heart-touching", emoji: "💗" },
  { id: "Cute", label: "Cute", emoji: "🌷" },
  { id: "Funny", label: "Funny", emoji: "😄" },
  { id: "Deep and Meaningful", label: "Deep and Meaningful", emoji: "🌙" },
  { id: "Apologetic", label: "Apologetic", emoji: "🙏" },
  { id: "Respectful", label: "Respectful", emoji: "🤍" },
  { id: "Sweet and Simple", label: "Sweet and Simple", emoji: "🍯" },
  { id: "Dramatic", label: "Dramatic", emoji: "🎭" },
  { id: "Inspirational", label: "Inspirational", emoji: "✨" },
  { id: "Grateful", label: "Grateful", emoji: "🌸" },
];

export const LANGUAGES: { id: LanguageOption; label: string; native: string; note: string }[] = [
  { id: "English", label: "English", native: "English", note: "Clear, warm & expressive" },
  { id: "Bengali", label: "Bengali", native: "বাংলা", note: "Pure poetic Bangla script" },
  { id: "Hindi", label: "Hindi", native: "हिन्दी", note: "Heartfelt Devanagari script" },
  { id: "Bengali + English", label: "Bengali + English", native: "বাংলা + EN", note: "Natural Banglish warmth" },
  { id: "Hindi + English", label: "Hindi + English", native: "हिन्दी + EN", note: "Natural Hinglish blend" },
];

export const MESSAGE_LENGTHS: { id: MessageLength; label: string; desc: string }[] = [
  { id: "Short", label: "Short", desc: "2–3 lines • Crisp & sweet" },
  { id: "Medium", label: "Medium", desc: "4–8 lines • Balanced & heartfelt" },
  { id: "Long", label: "Long", desc: "Heartfelt letter • Deep & poetic" },
];

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  emoji: string;
  isDark: boolean;
  bgGradient: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentSoft: string;
  buttonBg: string;
  buttonText: string;
  swatch: [string, string, string];
  defaultAnimation: AnimationStyle;
  defaultFont: FontStyle;
  defaultMusicMood: MusicMood;
  sealColor: string;
}

export const THEMES: ThemeConfig[] = [
  {
    id: "romantic-pink",
    name: "Romantic Pink",
    tagline: "Blush petals & soft candlelight",
    emoji: "🩷",
    isDark: false,
    bgGradient: "linear-gradient(155deg, #FFF1F5 0%, #FFE2EC 48%, #FFD6E5 100%)",
    cardBg: "rgba(255, 255, 255, 0.88)",
    cardBorder: "rgba(244, 114, 152, 0.35)",
    textPrimary: "#4A1228",
    textSecondary: "#89455D",
    accent: "#DF3A6D",
    accentSoft: "#FFE6EC",
    buttonBg: "linear-gradient(135deg, #E84579 0%, #C52256 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#FFF1F5", "#F47298", "#C52256"],
    defaultAnimation: "hearts",
    defaultFont: "serif",
    defaultMusicMood: "piano",
    sealColor: "#D6336C",
  },
  {
    id: "red-love",
    name: "Red Love",
    tagline: "Velvet crimson & golden glow",
    emoji: "❤️",
    isDark: true,
    bgGradient: "linear-gradient(155deg, #3D0814 0%, #6E0F24 52%, #29050E 100%)",
    cardBg: "rgba(62, 10, 22, 0.78)",
    cardBorder: "rgba(244, 162, 179, 0.28)",
    textPrimary: "#FFF3F5",
    textSecondary: "#F3C1CC",
    accent: "#FF5C7C",
    accentSoft: "rgba(255, 92, 124, 0.18)",
    buttonBg: "linear-gradient(135deg, #FF4D6D 0%, #B81D3A 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#3D0814", "#B81D3A", "#FF758F"],
    defaultAnimation: "hearts",
    defaultFont: "script",
    defaultMusicMood: "piano",
    sealColor: "#E11D48",
  },
  {
    id: "purple-dreams",
    name: "Purple Dreams",
    tagline: "Lavender twilight & starry dust",
    emoji: "💜",
    isDark: true,
    bgGradient: "linear-gradient(155deg, #211138 0%, #3F2169 52%, #1B0E2E 100%)",
    cardBg: "rgba(44, 23, 74, 0.78)",
    cardBorder: "rgba(209, 179, 255, 0.26)",
    textPrimary: "#F8F3FF",
    textSecondary: "#D9C7F5",
    accent: "#C084FC",
    accentSoft: "rgba(192, 132, 252, 0.18)",
    buttonBg: "linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#211138", "#7C3AED", "#E9D5FF"],
    defaultAnimation: "sparkles",
    defaultFont: "serif",
    defaultMusicMood: "dreamy",
    sealColor: "#9333EA",
  },
  {
    id: "elegant-black",
    name: "Elegant Black",
    tagline: "Noir satin & champagne gold",
    emoji: "🖤",
    isDark: true,
    bgGradient: "linear-gradient(155deg, #0D0B0E 0%, #1E1920 55%, #09080A 100%)",
    cardBg: "rgba(26, 22, 28, 0.86)",
    cardBorder: "rgba(212, 163, 115, 0.38)",
    textPrimary: "#FBF5EE",
    textSecondary: "#D6C5B3",
    accent: "#D4A373",
    accentSoft: "rgba(212, 163, 115, 0.15)",
    buttonBg: "linear-gradient(135deg, #E5B98A 0%, #B88450 100%)",
    buttonText: "#1A120A",
    swatch: ["#0D0B0E", "#2B242D", "#D4A373"],
    defaultAnimation: "sparkles",
    defaultFont: "serif",
    defaultMusicMood: "dreamy",
    sealColor: "#C5935D",
  },
  {
    id: "soft-cream",
    name: "Soft Cream",
    tagline: "Warm linen & handwritten grace",
    emoji: "🤍",
    isDark: false,
    bgGradient: "linear-gradient(155deg, #FFFDF9 0%, #FAF0E4 55%, #F2E2CF 100%)",
    cardBg: "rgba(255, 253, 249, 0.92)",
    cardBorder: "rgba(184, 132, 80, 0.28)",
    textPrimary: "#3D2B1F",
    textSecondary: "#7A5E4A",
    accent: "#B87A4A",
    accentSoft: "#F7EAE0",
    buttonBg: "linear-gradient(135deg, #C78A5B 0%, #9E6337 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#FFFDF9", "#EAD6C0", "#9E6337"],
    defaultAnimation: "minimal",
    defaultFont: "serif",
    defaultMusicMood: "musicbox",
    sealColor: "#A66A3F",
  },
  {
    id: "floral-garden",
    name: "Floral Garden",
    tagline: "Fresh blossoms & sunlit sage",
    emoji: "🌷",
    isDark: false,
    bgGradient: "linear-gradient(155deg, #F4FAF5 0%, #FFF2F5 52%, #E9F6EE 100%)",
    cardBg: "rgba(255, 255, 255, 0.9)",
    cardBorder: "rgba(116, 168, 134, 0.35)",
    textPrimary: "#213B2E",
    textSecondary: "#587366",
    accent: "#D95D7A",
    accentSoft: "#FCEBF0",
    buttonBg: "linear-gradient(135deg, #E26B87 0%, #B84263 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#E9F6EE", "#F8C8D4", "#3F7D5C"],
    defaultAnimation: "flowers",
    defaultFont: "serif",
    defaultMusicMood: "musicbox",
    sealColor: "#D95D7A",
  },
  {
    id: "birthday-celebration",
    name: "Birthday Celebration",
    tagline: "Golden confetti & joyful sparkle",
    emoji: "🎂",
    isDark: false,
    bgGradient: "linear-gradient(155deg, #FFF7E8 0%, #FFE9F1 52%, #FFF1D6 100%)",
    cardBg: "rgba(255, 255, 255, 0.92)",
    cardBorder: "rgba(245, 158, 11, 0.35)",
    textPrimary: "#4A2210",
    textSecondary: "#8A5337",
    accent: "#E15B64",
    accentSoft: "#FEF0D7",
    buttonBg: "linear-gradient(135deg, #F59E0B 0%, #E11D48 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#FFF7E8", "#F59E0B", "#E11D48"],
    defaultAnimation: "confetti",
    defaultFont: "rounded",
    defaultMusicMood: "musicbox",
    sealColor: "#EA580C",
  },
  {
    id: "friendship-fun",
    name: "Friendship Fun",
    tagline: "Sunny skies & warm laughter",
    emoji: "🫂",
    isDark: false,
    bgGradient: "linear-gradient(155deg, #ECFDF9 0%, #FEF9E7 55%, #E0F5FE 100%)",
    cardBg: "rgba(255, 255, 255, 0.92)",
    cardBorder: "rgba(20, 184, 166, 0.32)",
    textPrimary: "#133A3A",
    textSecondary: "#3F6D6E",
    accent: "#0D9488",
    accentSoft: "#CCFBF1",
    buttonBg: "linear-gradient(135deg, #14B8A6 0%, #0284C7 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#ECFDF9", "#14B8A6", "#F59E0B"],
    defaultAnimation: "confetti",
    defaultFont: "rounded",
    defaultMusicMood: "musicbox",
    sealColor: "#0D9488",
  },
  {
    id: "mothers-day",
    name: "Mother's Day Special",
    tagline: "Peony grace & tender gratitude",
    emoji: "🌸",
    isDark: false,
    bgGradient: "linear-gradient(155deg, #FFF5F8 0%, #FDECEF 50%, #FBF0E4 100%)",
    cardBg: "rgba(255, 255, 255, 0.92)",
    cardBorder: "rgba(219, 112, 147, 0.32)",
    textPrimary: "#4B1D31",
    textSecondary: "#855166",
    accent: "#C85A82",
    accentSoft: "#FCE8F0",
    buttonBg: "linear-gradient(135deg, #D97298 0%, #A9446B 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#FFF5F8", "#E7A5BC", "#A9446B"],
    defaultAnimation: "flowers",
    defaultFont: "serif",
    defaultMusicMood: "piano",
    sealColor: "#C85A82",
  },
  {
    id: "fathers-day",
    name: "Father's Day Special",
    tagline: "Classic navy & quiet strength",
    emoji: "💙",
    isDark: true,
    bgGradient: "linear-gradient(155deg, #0E1F38 0%, #1C385E 52%, #112238 100%)",
    cardBg: "rgba(18, 36, 62, 0.85)",
    cardBorder: "rgba(147, 197, 253, 0.28)",
    textPrimary: "#F0F6FF",
    textSecondary: "#BBD2EF",
    accent: "#60A5FA",
    accentSoft: "rgba(96, 165, 250, 0.16)",
    buttonBg: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#0E1F38", "#2563EB", "#93C5FD"],
    defaultAnimation: "sparkles",
    defaultFont: "serif",
    defaultMusicMood: "dreamy",
    sealColor: "#2563EB",
  },
  {
    id: "proposal-special",
    name: "Proposal Special",
    tagline: "Starlit rose & timeless magic",
    emoji: "💍",
    isDark: true,
    bgGradient: "linear-gradient(155deg, #2B0F26 0%, #521A40 48%, #210B1F 100%)",
    cardBg: "rgba(56, 17, 45, 0.8)",
    cardBorder: "rgba(244, 199, 171, 0.36)",
    textPrimary: "#FFF6F0",
    textSecondary: "#EFC8D2",
    accent: "#F4C7AB",
    accentSoft: "rgba(244, 199, 171, 0.15)",
    buttonBg: "linear-gradient(135deg, #F472B6 0%, #C0266A 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#2B0F26", "#C0266A", "#F4C7AB"],
    defaultAnimation: "sparkles",
    defaultFont: "script",
    defaultMusicMood: "piano",
    sealColor: "#BE185D",
  },
  {
    id: "apology-special",
    name: "Apology Special",
    tagline: "Calm twilight & sincere warmth",
    emoji: "🤍",
    isDark: false,
    bgGradient: "linear-gradient(155deg, #F1F4FA 0%, #E9EEF7 50%, #F7F1F3 100%)",
    cardBg: "rgba(255, 255, 255, 0.92)",
    cardBorder: "rgba(100, 116, 139, 0.28)",
    textPrimary: "#243045",
    textSecondary: "#5A6B84",
    accent: "#5B6EAE",
    accentSoft: "#E8ECF8",
    buttonBg: "linear-gradient(135deg, #6474A8 0%, #425080 100%)",
    buttonText: "#FFFFFF",
    swatch: ["#F1F4FA", "#94A3C8", "#425080"],
    defaultAnimation: "minimal",
    defaultFont: "serif",
    defaultMusicMood: "dreamy",
    sealColor: "#5B6EAE",
  },
];

export const THEME_MAP: Record<ThemeId, ThemeConfig> = Object.fromEntries(
  THEMES.map((t) => [t.id, t])
) as Record<ThemeId, ThemeConfig>;

export const OCCASION_MAP: Record<string, OccasionOption> = Object.fromEntries(
  OCCASIONS.map((o) => [o.id, o])
);

export const FONT_STYLES: { id: FontStyle; label: string; className: string }[] = [
  { id: "serif", label: "Elegant Serif", className: "font-serif" },
  { id: "script", label: "Romantic Script", className: "font-script" },
  { id: "sans", label: "Modern Clean", className: "font-sans" },
  { id: "rounded", label: "Soft & Warm", className: "font-sans tracking-wide" },
];

export const PHOTO_FRAMES: { id: PhotoFrameStyle; label: string }[] = [
  { id: "arch", label: "Arch" },
  { id: "polaroid", label: "Polaroid" },
  { id: "circle", label: "Circle Halo" },
  { id: "soft-square", label: "Soft Square" },
  { id: "heart", label: "Heart Accent" },
];

export const ANIMATION_STYLES: { id: AnimationStyle; label: string; emoji: string }[] = [
  { id: "hearts", label: "Floating Hearts", emoji: "💕" },
  { id: "flowers", label: "Petals & Flowers", emoji: "🌸" },
  { id: "sparkles", label: "Golden Sparkles", emoji: "✨" },
  { id: "confetti", label: "Celebration Confetti", emoji: "🎊" },
  { id: "minimal", label: "Calm & Minimal", emoji: "🌿" },
];

export const CARD_STYLES: { id: CardStyle; label: string }[] = [
  { id: "letter", label: "Wax-Sealed Letter" },
  { id: "glass", label: "Frosted Glass" },
  { id: "parchment", label: "Classic Parchment" },
  { id: "keepsake", label: "Framed Keepsake" },
];

export const MUSIC_MOODS: { id: MusicMood; label: string; desc: string }[] = [
  { id: "piano", label: "Gentle Piano", desc: "Warm romantic chords" },
  { id: "dreamy", label: "Dreamy Pad", desc: "Soft atmospheric shimmer" },
  { id: "musicbox", label: "Music Box", desc: "Delicate nostalgic chime" },
];

export const COLOR_TINTS: { label: string; value: string }[] = [
  { label: "Theme Default", value: "" },
  { label: "Rose Mist", value: "rgba(255, 192, 211, 0.22)" },
  { label: "Champagne Gold", value: "rgba(229, 185, 138, 0.22)" },
  { label: "Lavender Dusk", value: "rgba(192, 132, 252, 0.20)" },
  { label: "Midnight Veil", value: "rgba(15, 23, 42, 0.28)" },
  { label: "Peach Glow", value: "rgba(253, 186, 140, 0.22)" },
];

export function getRecommendedThemeForOccasion(occasionId: string): ThemeId {
  return OCCASION_MAP[occasionId]?.recommendedTheme ?? "romantic-pink";
}

export function getDefaultCustomization(themeId: ThemeId): SurpriseCustomization {
  const theme = THEME_MAP[themeId] ?? THEME_MAP["romantic-pink"];
  return {
    bgTint: "",
    accentColor: "",
    fontStyle: theme.defaultFont,
    photoFrame: "arch",
    animation: theme.defaultAnimation,
    cardStyle: "letter",
    musicMood: theme.defaultMusicMood,
    showDecorations: true,
  };
}

export function getOccasionClosing(occasionId: string, recipientName: string) {
  const found = OCCASION_MAP[occasionId];
  if (!found) {
    return {
      heading: `${recipientName}, you are truly special. ❤️`,
      subtitle: "Never forget how deeply you matter.",
    };
  }
  return {
    heading: found.closingHeading,
    subtitle: found.closingSubtitle,
  };
}

export function buildWhatsAppShareUrl(shareUrl: string, recipientName?: string) {
  const greeting = recipientName
    ? `Hey ${recipientName}! I created something special for you ❤️`
    : "Hey! I created something special for you ❤️";
  const text = `${greeting} Open this link: ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
