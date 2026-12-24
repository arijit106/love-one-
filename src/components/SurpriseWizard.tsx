"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Edit3,
  Eye,
  Heart,
  Loader2,
  Music2,
  PenTool,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  ANIMATION_STYLES,
  CARD_STYLES,
  COLOR_TINTS,
  EMOTIONS,
  FONT_STYLES,
  getDefaultCustomization,
  getRecommendedThemeForOccasion,
  LANGUAGES,
  MESSAGE_LENGTHS,
  MUSIC_MOODS,
  OCCASIONS,
  PHOTO_FRAMES,
  RELATIONSHIPS,
  THEME_MAP,
  THEMES,
} from "@/lib/constants";
import type {
  DraftWizardState,
  GeneratedNote,
  PublicSurprise,
  ThemeId,
} from "@/lib/types";
import {
  getStoredCreatorTokens,
  saveCreatorToken,
  WIZARD_DRAFT_STORAGE_KEY,
} from "@/lib/utils";
import { PhotoUploaderCropper } from "./PhotoUploaderCropper";
import { SurpriseExperience } from "./SurpriseExperience";
import { useToast } from "./Toast";

const STEP_LABELS = [
  "You",
  "Them",
  "Bond",
  "Occasion",
  "Feeling",
  "Language",
  "AI Note",
  "Design",
];

const INITIAL_DRAFT: DraftWizardState = {
  step: 1,
  senderName: "",
  senderNickname: "",
  senderEmail: "",
  recipientName: "",
  recipientNickname: "",
  recipientImageUrl: "",
  relationshipDetails: "",
  relationship: "",
  customRelationship: "",
  occasion: "",
  customOccasion: "",
  emotions: [],
  language: "English",
  messageLength: "Medium",
  customInstructions: "",
  generatedNotes: [],
  selectedMessage: "",
  messageSource: "custom",
  theme: "romantic-pink",
  themeManuallyOverridden: false,
  customization: getDefaultCustomization("romantic-pink"),
  musicEnabled: true,
};

export function SurpriseWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const editSlug = searchParams.get("edit");
  const initialOccasionParam = searchParams.get("occasion");

  const [draft, setDraft] = useState<DraftWizardState>(INITIAL_DRAFT);
  const [hydrated, setHydrated] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(Boolean(editSlug));
  const [disabledThemes, setDisabledThemes] = useState<ThemeId[]>([]);
  const [disabledOccasions, setDisabledOccasions] = useState<string[]>([]);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [aiProvider, setAiProvider] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNotConfiguredMsg, setAiNotConfiguredMsg] = useState<string | null>(null);
  const [variationSeed, setVariationSeed] = useState(0);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [showCustomComposer, setShowCustomComposer] = useState(false);
  const [combineText, setCombineText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [setupProvider, setSetupProvider] = useState<"gemini" | "openai">("gemini");
  const [setupApiKey, setSetupApiKey] = useState("");
  const [savingApiKey, setSavingApiKey] = useState(false);
  const [setupKeyError, setSetupKeyError] = useState<string | null>(null);

  // Load platform config
  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        setAiConfigured(Boolean(data.aiConfigured));
        setAiProvider(data.aiProvider || null);
        if (Array.isArray(data.settings?.disabled_themes)) {
          setDisabledThemes(data.settings.disabled_themes);
        }
        if (Array.isArray(data.settings?.disabled_occasions)) {
          setDisabledOccasions(data.settings.disabled_occasions);
        }
      })
      .catch(() => {
        setAiConfigured(false);
      });
  }, []);

  // Load existing surprise for edit mode OR restore autosaved draft
  useEffect(() => {
    if (editSlug) {
      const tokens = getStoredCreatorTokens();
      const token = tokens[editSlug];
      if (!token) {
        toast("Missing creator permission token for this surprise on this device.", "error");
        setLoadingEdit(false);
        setHydrated(true);
        return;
      }
      fetch(`/api/surprises/${encodeURIComponent(editSlug)}?edit=1`, {
        headers: { "x-creator-token": token },
      })
        .then(async (r) => {
          const data = await r.json();
          if (!r.ok) throw new Error(data.error || "Could not load surprise.");
          const s = data.surprise;
          setDraft({
            step: 7,
            senderName: s.sender_name || "",
            senderNickname: s.sender_nickname || "",
            senderEmail: "",
            recipientName: s.recipient_name || "",
            recipientNickname: s.recipient_nickname || "",
            recipientImageUrl: s.recipient_image_url || "",
            relationshipDetails: s.relationship_details || "",
            relationship: s.relationship || "",
            customRelationship: s.custom_relationship || "",
            occasion: s.occasion || "",
            customOccasion: s.custom_occasion || "",
            emotions: Array.isArray(s.emotions) ? s.emotions : [],
            language: s.language || "English",
            messageLength: s.message_length || "Medium",
            customInstructions: "",
            generatedNotes: [],
            selectedMessage: s.selected_message || "",
            messageSource: s.message_source || "custom",
            theme: s.theme || "romantic-pink",
            themeManuallyOverridden: true,
            customization: s.customization || getDefaultCustomization(s.theme || "romantic-pink"),
            musicEnabled: Boolean(s.music_enabled),
          });
        })
        .catch((err) => {
          toast(err instanceof Error ? err.message : "Could not load surprise.", "error");
        })
        .finally(() => {
          setLoadingEdit(false);
          setHydrated(true);
        });
      return;
    }

    // Restore autosaved draft from localStorage
    try {
      const saved = window.localStorage.getItem(WIZARD_DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DraftWizardState>;
        setDraft((prev) => ({
          ...prev,
          ...parsed,
          customization: {
            ...prev.customization,
            ...(parsed.customization || {}),
          },
        }));
      }
    } catch {
      // ignore corrupted draft
    }

    if (initialOccasionParam && OCCASIONS.some((o) => o.id === initialOccasionParam)) {
      const recTheme = getRecommendedThemeForOccasion(initialOccasionParam);
      setDraft((prev) => ({
        ...prev,
        occasion: initialOccasionParam,
        theme: prev.themeManuallyOverridden ? prev.theme : recTheme,
        customization: prev.themeManuallyOverridden
          ? prev.customization
          : getDefaultCustomization(recTheme),
      }));
    }

    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editSlug, initialOccasionParam]);

  // Autosave draft safely (never in edit mode)
  useEffect(() => {
    if (!hydrated || editSlug) return;
    try {
      window.localStorage.setItem(WIZARD_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft, hydrated, editSlug]);

  const recommendedTheme = useMemo(
    () => getRecommendedThemeForOccasion(draft.occasion),
    [draft.occasion]
  );

  const visibleOccasions = useMemo(
    () => OCCASIONS.filter((o) => !disabledOccasions.includes(o.id)),
    [disabledOccasions]
  );

  const visibleThemes = useMemo(
    () => THEMES.filter((t) => !disabledThemes.includes(t.id)),
    [disabledThemes]
  );

  const update = <K extends keyof DraftWizardState>(key: K, value: DraftWizardState[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const selectOccasion = (occId: string) => {
    const rec = getRecommendedThemeForOccasion(occId);
    setDraft((prev) => ({
      ...prev,
      occasion: occId,
      theme: prev.themeManuallyOverridden ? prev.theme : rec,
      customization: prev.themeManuallyOverridden
        ? prev.customization
        : getDefaultCustomization(rec),
    }));
  };

  const selectTheme = (themeId: ThemeId) => {
    const defaults = getDefaultCustomization(themeId);
    setDraft((prev) => ({
      ...prev,
      theme: themeId,
      themeManuallyOverridden: true,
      customization: {
        ...prev.customization,
        fontStyle: defaults.fontStyle,
        animation: defaults.animation,
        musicMood: defaults.musicMood,
        bgTint: "",
      },
    }));
  };

  const toggleEmotion = (id: string) => {
    setDraft((prev) => {
      const exists = prev.emotions.includes(id);
      if (exists) return { ...prev, emotions: prev.emotions.filter((e) => e !== id) };
      if (prev.emotions.length >= 4) {
        toast("You can pick up to 4 emotions for the clearest tone.", "info");
        return prev;
      }
      return { ...prev, emotions: [...prev.emotions, id] };
    });
  };

  const validateStep = (stepNum: number): string | null => {
    switch (stepNum) {
      case 1:
        if (!draft.senderName.trim()) return "Please enter your name.";
        if (
          draft.senderEmail.trim() &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.senderEmail.trim())
        ) {
          return "Please enter a valid email address or leave it blank.";
        }
        return null;
      case 2:
        if (!draft.recipientName.trim()) return "Please enter your loved one's name.";
        return null;
      case 3:
        if (!draft.relationship) return "Please select your relationship.";
        if (draft.relationship === "Other" && !draft.customRelationship.trim()) {
          return "Please specify your custom relationship.";
        }
        return null;
      case 4:
        if (!draft.occasion) return "Please select what you want to express.";
        if (draft.occasion === "Other" && !draft.customOccasion.trim()) {
          return "Please tell us what you want to express.";
        }
        return null;
      case 5:
        if (draft.emotions.length === 0) return "Please select at least one emotion.";
        return null;
      case 6:
        return null;
      case 7:
        if (draft.selectedMessage.trim().length < 5) {
          return "Please select an AI note or write your own message before continuing.";
        }
        return null;
      default:
        return null;
    }
  };

  const goNext = () => {
    const err = validateStep(draft.step);
    if (err) {
      toast(err, "error");
      return;
    }
    const nextStep = Math.min(8, draft.step + 1);
    update("step", nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    update("step", Math.max(1, draft.step - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGenerateNotes = async (append = false) => {
    setGenerating(true);
    setAiError(null);
    setAiNotConfiguredMsg(null);
    const nextSeed = variationSeed + 1;
    setVariationSeed(nextSeed);

    try {
      const res = await fetch("/api/generate-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: draft.senderName.trim(),
          senderNickname: draft.senderNickname.trim(),
          recipientName: draft.recipientName.trim(),
          recipientNickname: draft.recipientNickname.trim(),
          relationship: draft.relationship,
          customRelationship: draft.customRelationship.trim(),
          relationshipDetails: draft.relationshipDetails.trim(),
          occasion: draft.occasion,
          customOccasion: draft.customOccasion.trim(),
          emotions: draft.emotions,
          language: draft.language,
          messageLength: draft.messageLength,
          customInstructions: draft.customInstructions.trim(),
          variationSeed: nextSeed,
        }),
      });
      const data = await res.json();

      if (res.status === 503 || data.configured === false) {
        setAiConfigured(false);
        setAiNotConfiguredMsg(
          data.error ||
            "AI generation is not configured yet. Add GEMINI_API_KEY or OPENAI_API_KEY to .env.local."
        );
        setShowCustomComposer(true);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Could not generate notes right now.");
      }

      const incoming = (data.notes || []) as GeneratedNote[];
      setAiConfigured(true);
      setAiProvider(data.provider || aiProvider);
      setDraft((prev) => ({
        ...prev,
        generatedNotes: append ? [...prev.generatedNotes, ...incoming] : incoming,
      }));
      toast("Generated 3 personalized notes just for you! ✨", "success");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Failed to generate AI notes.");
      toast("AI generation couldn't complete. Please try again.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleCombineWithNote = () => {
    const extra = combineText.trim();
    if (!extra) {
      toast("Type a personal sentence to combine first.", "info");
      return;
    }
    const base = draft.selectedMessage.trim();
    const merged = base ? `${base}\n\n${extra}` : extra;
    setDraft((prev) => ({
      ...prev,
      selectedMessage: merged,
      messageSource: base ? "hybrid" : "custom",
    }));
    setCombineText("");
    toast("Added your personal touch to the selected note! ❤️", "success");
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast("Message copied to clipboard!", "success");
    } catch {
      toast("Could not copy automatically.", "error");
    }
  };

  const handleSaveApiKey = async () => {
    const trimmed = setupApiKey.trim();
    if (trimmed.length < 12) {
      setSetupKeyError("Please paste a valid Gemini or OpenAI API key.");
      return;
    }
    setSavingApiKey(true);
    setSetupKeyError(null);
    try {
      const res = await fetch("/api/setup/ai-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: setupProvider, apiKey: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSetupKeyError(data.error || "Could not save API key.");
        return;
      }
      setSetupApiKey("");
      setAiConfigured(true);
      setAiProvider(data.activeProvider || setupProvider);
      setAiNotConfiguredMsg(null);
      setAiError(null);
      toast("Live AI key saved! Click 'Generate with AI' now ✨", "success");
    } catch {
      setSetupKeyError("Network error while saving API key.");
    } finally {
      setSavingApiKey(false);
    }
  };

  const handlePublish = async () => {
    for (const s of [1, 2, 3, 4, 5, 7]) {
      const err = validateStep(s);
      if (err) {
        toast(err, "error");
        update("step", s);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        senderName: draft.senderName.trim(),
        senderNickname: draft.senderNickname.trim() || null,
        senderEmail: draft.senderEmail.trim() || null,
        recipientName: draft.recipientName.trim(),
        recipientNickname: draft.recipientNickname.trim() || null,
        relationshipDetails: draft.relationshipDetails.trim() || null,
        relationship: draft.relationship,
        customRelationship: draft.customRelationship.trim() || null,
        occasion: draft.occasion,
        customOccasion: draft.customOccasion.trim() || null,
        emotions: draft.emotions,
        language: draft.language,
        messageLength: draft.messageLength,
        selectedMessage: draft.selectedMessage.trim(),
        messageSource: draft.messageSource,
        recipientImageUrl: draft.recipientImageUrl || null,
        theme: draft.theme,
        customization: draft.customization,
        musicEnabled: draft.musicEnabled,
        generatedMessages: draft.generatedNotes.map((n) => n.body).slice(0, 6),
      };

      if (editSlug) {
        const token = getStoredCreatorTokens()[editSlug];
        const res = await fetch(`/api/surprises/${encodeURIComponent(editSlug)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-creator-token": token || "",
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not update surprise.");
        toast("Your surprise has been updated! ✨", "success");
        router.push(`/dashboard?new=${encodeURIComponent(editSlug)}`);
        return;
      }

      const res = await fetch("/api/surprises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.surprise?.public_slug) {
        throw new Error(data.error || "Could not create surprise.");
      }

      if (data.creatorToken) {
        saveCreatorToken(data.surprise.public_slug, data.creatorToken);
      }
      window.localStorage.removeItem(WIZARD_DRAFT_STORAGE_KEY);
      toast("Your unique surprise link is ready! ❤️", "success");
      router.push(`/dashboard?new=${encodeURIComponent(data.surprise.public_slug)}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Something went wrong.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const previewSurprise: PublicSurprise = useMemo(
    () => ({
      public_slug: editSlug || "live-preview",
      sender_name: draft.senderName.trim() || "You",
      sender_nickname: draft.senderNickname.trim() || null,
      recipient_name: draft.recipientName.trim() || "Someone Special",
      recipient_nickname: draft.recipientNickname.trim() || null,
      relationship: draft.relationship || "Girlfriend",
      custom_relationship: draft.customRelationship || null,
      occasion: draft.occasion || "Make Someone Feel Special",
      custom_occasion: draft.customOccasion || null,
      emotions: draft.emotions.length ? draft.emotions : ["Heart-touching"],
      language: draft.language,
      selected_message:
        draft.selectedMessage.trim() ||
        "Your heartfelt message will appear right here, wrapped in warm animations and gentle music.",
      recipient_image_url: draft.recipientImageUrl || null,
      theme: draft.theme,
      customization: draft.customization,
      music_enabled: draft.musicEnabled,
      created_at: new Date().toISOString(),
      is_active: true,
      is_expired: false,
    }),
    [draft, editSlug]
  );

  if (loadingEdit || !hydrated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-rosewood-700">
        <Loader2 className="w-7 h-7 animate-spin text-rosewood-500" />
        <p className="text-sm font-medium">
          {loadingEdit ? "Loading your surprise..." : "Preparing your canvas..."}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 pb-10">
      {/* Progress Indicator */}
      <div className="max-w-3xl mx-auto mb-5 sm:mb-8">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-rosewood-600">
            {editSlug ? "Editing" : "Step"} {draft.step} of 8
            <span className="sm:hidden"> • {STEP_LABELS[draft.step - 1]}</span>
          </p>
          {!editSlug && (
            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem(WIZARD_DRAFT_STORAGE_KEY);
                setDraft(INITIAL_DRAFT);
                toast("Started a fresh surprise draft.", "info");
              }}
              className="text-xs text-rosewood-600/80 hover:text-rosewood-800 underline underline-offset-2 shrink-0"
            >
              Reset Draft
            </button>
          )}
        </div>

        <div className="h-2 rounded-full bg-rosewood-100 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-rosewood-400 via-rosewood-500 to-rosewood-700"
            initial={false}
            animate={{ width: `${(draft.step / 8) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <div className="hidden sm:grid grid-cols-8 gap-1 mt-2.5">
          {STEP_LABELS.map((label, i) => {
            const num = i + 1;
            const active = draft.step === num;
            const done = draft.step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (num <= draft.step || !validateStep(draft.step)) {
                    update("step", num);
                  }
                }}
                className={`text-[11px] font-medium text-center transition ${
                  active
                    ? "text-rosewood-700 font-semibold"
                    : done
                    ? "text-rosewood-500 hover:text-rosewood-700"
                    : "text-rosewood-300"
                }`}
              >
                {done ? "✓ " : ""}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Step Container */}
      <div className={draft.step === 8 ? "grid lg:grid-cols-12 gap-7 items-start" : "max-w-3xl mx-auto"}>
        <div
          className={`${
            draft.step === 8 ? "lg:col-span-7" : ""
          } rounded-[1.5rem] sm:rounded-[2rem] bg-white/90 backdrop-blur-md border border-rosewood-100 shadow-luxe p-4 sm:p-8`}
        >
          <AnimatePresence mode="wait">
            {/* STEP 1: SENDER INFO */}
            {draft.step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                    First, tell us about you 💌
                  </h1>
                  <p className="text-sm text-rosewood-700/80 mt-1.5">
                    We&apos;ll use your name to sign the letter naturally.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                      Your Name <span className="text-rosewood-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={draft.senderName}
                      onChange={(e) => update("senderName", e.target.value)}
                      placeholder="e.g., Arjun, Riya, Rahul..."
                      maxLength={80}
                      className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                      Nickname <span className="text-xs font-normal text-rosewood-500">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={draft.senderNickname}
                      onChange={(e) => update("senderNickname", e.target.value)}
                      placeholder="What do they lovingly call you?"
                      maxLength={60}
                      className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                      Email Address{" "}
                      <span className="text-xs font-normal text-rosewood-500">
                        (optional — kept strictly private)
                      </span>
                    </label>
                    <input
                      type="email"
                      value={draft.senderEmail}
                      onChange={(e) => update("senderEmail", e.target.value)}
                      placeholder="you@example.com"
                      maxLength={120}
                      className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none transition"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: RECIPIENT INFO */}
            {draft.step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                    Who is this surprise for? ✨
                  </h1>
                  <p className="text-sm text-rosewood-700/80 mt-1.5">
                    Add their name and a favorite photo to make their reveal unforgettable.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                        Loved One&apos;s Name <span className="text-rosewood-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={draft.recipientName}
                        onChange={(e) => update("recipientName", e.target.value)}
                        placeholder="e.g., Priya, Maa, Rahul..."
                        maxLength={80}
                        className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                        Nickname <span className="text-xs font-normal text-rosewood-500">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={draft.recipientNickname}
                        onChange={(e) => update("recipientNickname", e.target.value)}
                        placeholder="e.g., Didi, Sunshine, Jaan..."
                        maxLength={60}
                        className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                      Upload Loved One&apos;s Photo{" "}
                      <span className="text-xs font-normal text-rosewood-500">(optional but magical)</span>
                    </label>
                    <PhotoUploaderCropper
                      value={draft.recipientImageUrl}
                      onChange={(url) => update("recipientImageUrl", url)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                      Special Memory or Detail{" "}
                      <span className="text-xs font-normal text-rosewood-500">(optional)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={draft.relationshipDetails}
                      onChange={(e) => update("relationshipDetails", e.target.value)}
                      placeholder="e.g., Our rainy evening coffee walk, how she always stays up waiting for me, the trip to Darjeeling..."
                      maxLength={400}
                      className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3 text-base sm:text-sm text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none transition resize-none"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: RELATIONSHIP */}
            {draft.step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                    What is your relationship?
                  </h1>
                  <p className="text-sm text-rosewood-700/80 mt-1.5">
                    Our AI adapts the warmth and boundaries carefully for every relationship.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {RELATIONSHIPS.map((rel) => {
                    const selected = draft.relationship === rel.id;
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => update("relationship", rel.id)}
                        className={`text-left rounded-2xl p-3.5 border transition-all flex flex-col gap-1 ${
                          selected
                            ? "border-rosewood-500 bg-rosewood-50 shadow-sm ring-2 ring-rosewood-200"
                            : "border-rosewood-100 bg-white hover:border-rosewood-300 hover:bg-rosewood-50/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{rel.emoji}</span>
                          {selected && <Check className="w-4 h-4 text-rosewood-600" />}
                        </div>
                        <span className="text-sm font-semibold text-rosewood-950">{rel.label}</span>
                        <span className="text-[11px] text-rosewood-700/75 leading-tight">
                          {rel.tagline}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {draft.relationship === "Other" && (
                  <div>
                    <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                      Custom Relationship <span className="text-rosewood-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={draft.customRelationship}
                      onChange={(e) => update("customRelationship", e.target.value)}
                      placeholder="e.g., Mentor, Cousin, Teacher, Grandmother..."
                      maxLength={80}
                      className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm text-rosewood-950 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none"
                    />
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 4: OCCASION */}
            {draft.step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                    What do you want to express?
                  </h1>
                  <p className="text-sm text-rosewood-700/80 mt-1.5">
                    We&apos;ll automatically recommend a matching theme and closing screen too.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {visibleOccasions.map((occ) => {
                    const selected = draft.occasion === occ.id;
                    return (
                      <button
                        key={occ.id}
                        type="button"
                        onClick={() => selectOccasion(occ.id)}
                        className={`text-left rounded-2xl p-3.5 border transition-all flex flex-col gap-1 ${
                          selected
                            ? "border-rosewood-500 bg-rosewood-50 shadow-sm ring-2 ring-rosewood-200"
                            : "border-rosewood-100 bg-white hover:border-rosewood-300 hover:bg-rosewood-50/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{occ.emoji}</span>
                          {selected && <Check className="w-4 h-4 text-rosewood-600" />}
                        </div>
                        <span className="text-sm font-semibold text-rosewood-950 leading-snug">
                          {occ.label}
                        </span>
                        <span className="text-[11px] text-rosewood-700/75 leading-tight line-clamp-2">
                          {occ.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {draft.occasion === "Other" && (
                  <div>
                    <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                      Tell us what you want to express. <span className="text-rosewood-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={draft.customOccasion}
                      onChange={(e) => update("customOccasion", e.target.value)}
                      placeholder="e.g., Wishing luck before her final exams, celebrating moving to a new city..."
                      maxLength={160}
                      className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm text-rosewood-950 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none"
                    />
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 5: EMOTIONS */}
            {draft.step === 5 && (
              <motion.div
                key="step-5"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                    How do you want your message to feel?
                  </h1>
                  <p className="text-sm text-rosewood-700/80 mt-1.5">
                    Select one or blend up to 4 emotions together.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {EMOTIONS.map((em) => {
                    const selected = draft.emotions.includes(em.id);
                    return (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => toggleEmotion(em.id)}
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium border transition-all ${
                          selected
                            ? "border-rosewood-600 bg-rosewood-600 text-white shadow-md scale-[1.03]"
                            : "border-rosewood-200 bg-white text-rosewood-900 hover:border-rosewood-400 hover:bg-rosewood-50"
                        }`}
                      >
                        <span>{em.emoji}</span>
                        <span>{em.label}</span>
                      </button>
                    );
                  })}
                </div>

                {draft.emotions.length > 0 && (
                  <p className="text-xs font-medium text-rosewood-600">
                    Selected mood: {draft.emotions.join(" + ")}
                  </p>
                )}
              </motion.div>
            )}

            {/* STEP 6: LANGUAGE & LENGTH */}
            {draft.step === 6 && (
              <motion.div
                key="step-6"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-7"
              >
                <div>
                  <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                    Choose language & length
                  </h1>
                  <p className="text-sm text-rosewood-700/80 mt-1.5">
                    Every language renders in native, graceful typography.
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-rosewood-900">Preferred Language</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {LANGUAGES.map((lang) => {
                      const selected = draft.language === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => update("language", lang.id)}
                          className={`text-left rounded-2xl p-4 border transition-all flex items-center justify-between ${
                            selected
                              ? "border-rosewood-500 bg-rosewood-50 ring-2 ring-rosewood-200"
                              : "border-rosewood-100 bg-white hover:border-rosewood-300"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-rosewood-950">{lang.label}</p>
                            <p className="text-xs text-rosewood-700/75 mt-0.5">{lang.note}</p>
                          </div>
                          <span className="text-sm font-semibold text-rosewood-600">
                            {lang.native}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-rosewood-900">Message Length</p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {MESSAGE_LENGTHS.map((len) => {
                      const selected = draft.messageLength === len.id;
                      return (
                        <button
                          key={len.id}
                          type="button"
                          onClick={() => update("messageLength", len.id)}
                          className={`text-left rounded-2xl p-4 border transition-all ${
                            selected
                              ? "border-rosewood-500 bg-rosewood-50 ring-2 ring-rosewood-200"
                              : "border-rosewood-100 bg-white hover:border-rosewood-300"
                          }`}
                        >
                          <p className="text-sm font-semibold text-rosewood-950">{len.label}</p>
                          <p className="text-xs text-rosewood-700/75 mt-1">{len.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-rosewood-900 mb-1.5">
                    Optional Instructions for AI{" "}
                    <span className="text-xs font-normal text-rosewood-500">(optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={draft.customInstructions}
                    onChange={(e) => update("customInstructions", e.target.value)}
                    placeholder="e.g., Mention her love for rainy evenings and tea, keep it shy and gentle..."
                    maxLength={400}
                    className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3 text-base sm:text-sm text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none resize-none"
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 7: AI PERSONALIZED NOTE GENERATOR */}
            {draft.step === 7 && (
              <motion.div
                key="step-7"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                      Craft your heartfelt note ✍️
                    </h1>
                    <p className="text-sm text-rosewood-700/80 mt-1">
                      For <strong>{draft.recipientName}</strong> ({draft.relationship}) •{" "}
                      {draft.occasion} • {draft.language}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGenerateNotes(false)}
                    disabled={generating}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md hover:shadow-glow disabled:opacity-60 transition shrink-0"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Writing...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4" />
                        {draft.generatedNotes.length > 0 ? "Regenerate 3 Notes" : "Generate with AI"}
                      </>
                    )}
                  </button>
                </div>

                {/* Explicit AI Not Configured Notice */}
                {(aiConfigured === false || aiNotConfiguredMsg) && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 space-y-4 text-amber-950">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-1.5 text-sm">
                        <p className="font-semibold">
                          Live AI API key is not configured on this server yet
                        </p>
                        <p className="text-amber-900/85 leading-relaxed">
                          Get a free Gemini key (takes ~30 seconds) or an OpenAI key, then paste it below to save directly to your local <code className="font-mono text-xs bg-white/80 px-1.5 py-0.5 rounded border border-amber-200">.env.local</code> and turn on live AI right away — no restart needed.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white border border-amber-300 text-amber-950 hover:bg-amber-100/70 transition"
                      >
                        1. Get Free Gemini Key ↗
                      </a>
                      <a
                        href="https://platform.openai.com/api-keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white/70 border border-amber-200 text-amber-900 hover:bg-white transition"
                      >
                        Or OpenAI API Key ↗
                      </a>
                    </div>

                    <div className="rounded-xl bg-white/85 border border-amber-200 p-3.5 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSetupProvider("gemini")}
                          className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                            setupProvider === "gemini"
                              ? "bg-amber-600 text-white"
                              : "bg-amber-50 text-amber-900 border border-amber-200"
                          }`}
                        >
                          Gemini
                        </button>
                        <button
                          type="button"
                          onClick={() => setSetupProvider("openai")}
                          className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                            setupProvider === "openai"
                              ? "bg-amber-600 text-white"
                              : "bg-amber-50 text-amber-900 border border-amber-200"
                          }`}
                        >
                          OpenAI
                        </button>
                        <span className="text-[11px] text-amber-800/80 ml-auto">
                          Local dev setup only
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="password"
                          value={setupApiKey}
                          onChange={(e) => {
                            setSetupApiKey(e.target.value);
                            setSetupKeyError(null);
                          }}
                          placeholder={
                            setupProvider === "gemini"
                              ? "Paste your Gemini key (AIza...)"
                              : "Paste your OpenAI key (sk-...)"
                          }
                          className="flex-1 rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-base sm:text-xs text-rosewood-950 outline-none focus:border-rosewood-500"
                        />
                        <button
                          type="button"
                          onClick={handleSaveApiKey}
                          disabled={savingApiKey}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rosewood-700 text-white hover:bg-rosewood-800 disabled:opacity-60 transition"
                        >
                          {savingApiKey && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          Save & Enable Live AI
                        </button>
                      </div>

                      {setupKeyError && (
                        <p className="text-xs text-rose-700 font-medium">{setupKeyError}</p>
                      )}
                    </div>

                    <p className="text-xs text-amber-800/85">
                      Meanwhile, you can write your own heartfelt note below and complete the entire surprise experience!
                    </p>
                  </div>
                )}

                {aiError && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}

                {/* Generated Notes Cards */}
                {draft.generatedNotes.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs uppercase tracking-[0.2em] font-semibold text-rosewood-600">
                        AI Suggestions {aiProvider ? `(${aiProvider})` : ""}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleGenerateNotes(true)}
                        disabled={generating}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-rosewood-700 hover:text-rosewood-900"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Generate More
                      </button>
                    </div>

                    <div className="grid gap-4">
                      {draft.generatedNotes.map((note) => {
                        const isSelected = draft.selectedMessage.trim() === note.body.trim();
                        const isEditing = editingNoteId === note.id;

                        return (
                          <div
                            key={note.id}
                            className={`rounded-2xl border p-5 transition-all space-y-3 ${
                              isSelected
                                ? "border-rosewood-500 bg-rosewood-50/70 ring-2 ring-rosewood-200 shadow-sm"
                                : "border-rosewood-150 bg-white hover:border-rosewood-300"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="font-serif text-lg font-semibold text-rosewood-950">
                                  {note.title}
                                </p>
                                <p className="text-[11px] font-medium text-rosewood-600">
                                  {note.tone}
                                </p>
                              </div>
                              {isSelected && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rosewood-600 text-white px-2.5 py-1 text-[11px] font-semibold">
                                  <Check className="w-3 h-3" /> Selected
                                </span>
                              )}
                            </div>

                            {isEditing ? (
                              <div className="space-y-2.5">
                                <textarea
                                  rows={5}
                                  value={editingNoteText}
                                  onChange={(e) => setEditingNoteText(e.target.value)}
                                  className="w-full rounded-xl border border-rosewood-300 bg-white p-3 text-sm leading-relaxed text-rosewood-950 outline-none focus:ring-2 focus:ring-rosewood-200"
                                />
                                <div className="flex gap-2 justify-end">
                                  <button
                                    type="button"
                                    onClick={() => setEditingNoteId(null)}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-rosewood-700 hover:bg-rosewood-100"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDraft((prev) => ({
                                        ...prev,
                                        generatedNotes: prev.generatedNotes.map((n) =>
                                          n.id === note.id ? { ...n, body: editingNoteText.trim() } : n
                                        ),
                                        selectedMessage: editingNoteText.trim(),
                                        messageSource: "hybrid",
                                      }));
                                      setEditingNoteId(null);
                                      toast("Updated & selected this note!", "success");
                                    }}
                                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rosewood-600 text-white hover:bg-rosewood-700"
                                  >
                                    Save & Select
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p className="whitespace-pre-line text-sm leading-[1.75] text-rosewood-900">
                                {note.body}
                              </p>
                            )}

                            {!isEditing && (
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDraft((prev) => ({
                                      ...prev,
                                      selectedMessage: note.body,
                                      messageSource: "ai",
                                    }));
                                    toast("Selected this note for your surprise! ❤️", "success");
                                  }}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                                    isSelected
                                      ? "bg-rosewood-600 text-white"
                                      : "bg-rosewood-100 text-rosewood-800 hover:bg-rosewood-200"
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  {isSelected ? "Selected" : "Select"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingNoteId(note.id);
                                    setEditingNoteText(note.body);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white border border-rosewood-200 text-rosewood-800 hover:bg-rosewood-50"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(note.body)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white border border-rosewood-200 text-rosewood-800 hover:bg-rosewood-50"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                  Copy
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Action strip: Write own / Edit selected / Regenerate */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomComposer((s) => !s)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-rosewood-200 bg-white text-rosewood-900 hover:bg-rosewood-50"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    {draft.selectedMessage ? "Edit Selected Message" : "Write My Own Note"}
                  </button>
                  {draft.generatedNotes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleGenerateNotes(false)}
                      disabled={generating}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-rosewood-200 bg-white text-rosewood-900 hover:bg-rosewood-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Regenerate
                    </button>
                  )}
                </div>

                {/* Selected Message Editor & Combine Custom Text */}
                {(showCustomComposer || draft.selectedMessage || aiConfigured === false) && (
                  <div className="rounded-2xl bg-rosewood-50/60 border border-rosewood-200/80 p-5 space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-rosewood-950 mb-1.5">
                        Your Final Message{" "}
                        <span className="text-xs font-normal text-rosewood-600">
                          (Dear {draft.recipientNickname || draft.recipientName}, ... With love, {draft.senderName} are added automatically)
                        </span>
                      </label>
                      <textarea
                        rows={6}
                        value={draft.selectedMessage}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            selectedMessage: e.target.value,
                            messageSource: prev.messageSource === "ai" ? "hybrid" : prev.messageSource,
                          }))
                        }
                        placeholder="Write straight from your heart here — in English, বাংলা, हिन्दी, Banglish, or Hinglish..."
                        maxLength={4000}
                        className="w-full rounded-2xl border border-rosewood-200 bg-white px-4 py-3.5 text-base sm:text-sm leading-relaxed text-rosewood-950 placeholder:text-rosewood-300 focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100 outline-none resize-y"
                      />
                    </div>

                    {draft.selectedMessage.trim().length > 0 && (
                      <div className="pt-2 border-t border-rosewood-200/60 space-y-2">
                        <p className="text-xs font-semibold text-rosewood-800">
                          Combine with a personal line or memory
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={combineText}
                            onChange={(e) => setCombineText(e.target.value)}
                            placeholder="e.g., P.S. Meet me at our favorite café at 6 ❤️"
                            maxLength={400}
                            className="flex-1 rounded-xl border border-rosewood-200 bg-white px-3.5 py-2.5 text-base sm:text-xs text-rosewood-950 outline-none focus:border-rosewood-500"
                          />
                          <button
                            type="button"
                            onClick={handleCombineWithNote}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rosewood-700 text-white hover:bg-rosewood-800"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Append
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 8: CUSTOMIZE SURPRISE PAGE */}
            {draft.step === 8 && (
              <motion.div
                key="step-8"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-3xl font-bold text-rosewood-950">
                      Customize their surprise 🎨
                    </h1>
                    <p className="text-sm text-rosewood-700/80 mt-1">
                      Recommended theme:{" "}
                      <strong>{THEME_MAP[recommendedTheme]?.name}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobilePreviewOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-rosewood-100 text-rosewood-900"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                </div>

                {/* 12 Themes Grid */}
                <div className="space-y-2.5">
                  <p className="text-sm font-semibold text-rosewood-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-rosewood-500" />
                    Choose Theme
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {visibleThemes.map((t) => {
                      const selected = draft.theme === t.id;
                      const isRec = t.id === recommendedTheme;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => selectTheme(t.id)}
                          className={`relative text-left rounded-2xl p-3 border transition-all ${
                            selected
                              ? "border-rosewood-600 ring-2 ring-rosewood-200 bg-rosewood-50/70"
                              : "border-rosewood-150 bg-white hover:border-rosewood-300"
                          }`}
                        >
                          {isRec && (
                            <span className="absolute -top-2 right-2 rounded-full bg-champagne-400 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 shadow-sm">
                              Best Fit
                            </span>
                          )}
                          <div className="flex items-center gap-1 mb-2">
                            {t.swatch.map((color, idx) => (
                              <span
                                key={idx}
                                className="w-4 h-4 rounded-full border border-black/10"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                          <p className="text-xs font-semibold text-rosewood-950">
                            {t.emoji} {t.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fine-grained Customizer */}
                <div className="space-y-5 pt-2 border-t border-rosewood-100">
                  <p className="text-sm font-semibold text-rosewood-900 flex items-center gap-1.5">
                    <Settings2 className="w-4 h-4 text-rosewood-500" />
                    Style Details
                  </p>

                  {/* Font Style */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-rosewood-700">Message Font</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {FONT_STYLES.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() =>
                            update("customization", { ...draft.customization, fontStyle: f.id })
                          }
                          className={`py-2 px-3 rounded-xl text-xs font-medium border transition ${
                            draft.customization.fontStyle === f.id
                              ? "border-rosewood-600 bg-rosewood-600 text-white"
                              : "border-rosewood-200 bg-white text-rosewood-900"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Photo Frame */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-rosewood-700">Photo Frame Style</p>
                    <div className="flex flex-wrap gap-2">
                      {PHOTO_FRAMES.map((pf) => (
                        <button
                          key={pf.id}
                          type="button"
                          onClick={() =>
                            update("customization", { ...draft.customization, photoFrame: pf.id })
                          }
                          className={`py-1.5 px-3 rounded-full text-xs font-medium border transition ${
                            draft.customization.photoFrame === pf.id
                              ? "border-rosewood-600 bg-rosewood-600 text-white"
                              : "border-rosewood-200 bg-white text-rosewood-900"
                          }`}
                        >
                          {pf.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Floating Animations */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-rosewood-700">Floating Effects</p>
                    <div className="flex flex-wrap gap-2">
                      {ANIMATION_STYLES.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() =>
                            update("customization", { ...draft.customization, animation: a.id })
                          }
                          className={`py-1.5 px-3 rounded-full text-xs font-medium border transition ${
                            draft.customization.animation === a.id
                              ? "border-rosewood-600 bg-rosewood-600 text-white"
                              : "border-rosewood-200 bg-white text-rosewood-900"
                          }`}
                        >
                          {a.emoji} {a.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message Card Design */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-rosewood-700">Message Card Design</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {CARD_STYLES.map((cs) => (
                        <button
                          key={cs.id}
                          type="button"
                          onClick={() =>
                            update("customization", { ...draft.customization, cardStyle: cs.id })
                          }
                          className={`py-2 px-2.5 rounded-xl text-xs font-medium border transition ${
                            draft.customization.cardStyle === cs.id
                              ? "border-rosewood-600 bg-rosewood-600 text-white"
                              : "border-rosewood-200 bg-white text-rosewood-900"
                          }`}
                        >
                          {cs.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Background Tint */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-rosewood-700">Background Color Tint</p>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_TINTS.map((tint) => (
                        <button
                          key={tint.label}
                          type="button"
                          onClick={() =>
                            update("customization", { ...draft.customization, bgTint: tint.value })
                          }
                          className={`inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-medium border transition ${
                            draft.customization.bgTint === tint.value
                              ? "border-rosewood-600 bg-rosewood-50 text-rosewood-950 font-semibold"
                              : "border-rosewood-200 bg-white text-rosewood-800"
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: tint.value || "#FFFFFF" }}
                          />
                          {tint.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Decorations & Music Toggle */}
                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    <label className="flex items-center justify-between gap-3 rounded-2xl border border-rosewood-200 bg-white px-4 py-3 cursor-pointer">
                      <span className="text-xs font-semibold text-rosewood-900">
                        Background Decorations
                      </span>
                      <input
                        type="checkbox"
                        checked={draft.customization.showDecorations}
                        onChange={(e) =>
                          update("customization", {
                            ...draft.customization,
                            showDecorations: e.target.checked,
                          })
                        }
                        className="w-4 h-4 accent-rosewood-600"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-3 rounded-2xl border border-rosewood-200 bg-white px-4 py-3 cursor-pointer">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rosewood-900">
                        <Music2 className="w-3.5 h-3.5 text-rosewood-500" />
                        Optional Background Music
                      </span>
                      <input
                        type="checkbox"
                        checked={draft.musicEnabled}
                        onChange={(e) => update("musicEnabled", e.target.checked)}
                        className="w-4 h-4 accent-rosewood-600"
                      />
                    </label>
                  </div>

                  {draft.musicEnabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {MUSIC_MOODS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            update("customization", { ...draft.customization, musicMood: m.id })
                          }
                          className={`rounded-xl p-2.5 text-left border transition ${
                            draft.customization.musicMood === m.id
                              ? "border-rosewood-600 bg-rosewood-50"
                              : "border-rosewood-200 bg-white"
                          }`}
                        >
                          <p className="text-xs font-semibold text-rosewood-950">{m.label}</p>
                          <p className="text-[10px] text-rosewood-700/75">{m.desc}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Footer (sticky on mobile for thumb-friendly navigation) */}
          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-rosewood-100 sticky sm:static bottom-0 z-20 -mx-4 sm:mx-0 px-4 sm:px-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-0 bg-white/95 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none rounded-b-[1.5rem] sm:rounded-none flex items-center justify-between gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={draft.step === 1}
              className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 min-h-[46px] rounded-full text-sm font-medium text-rosewood-800 border border-rosewood-200 bg-white hover:bg-rosewood-50 disabled:opacity-40 transition shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {draft.step < 8 ? (
              <button
                type="button"
                onClick={goNext}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 sm:px-7 min-h-[46px] rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 to-rosewood-700 shadow-md hover:shadow-glow hover:-translate-y-0.5 transition-all"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePublish}
                disabled={submitting}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 sm:px-7 min-h-[46px] rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-500 via-rosewood-600 to-rosewood-700 shadow-luxe hover:shadow-glow disabled:opacity-60 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 fill-white shrink-0" />
                    <span className="truncate">{editSlug ? "Save Changes" : "Generate Link"}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Sticky Live Preview on Step 8 Desktop */}
        {draft.step === 8 && (
          <div className="hidden lg:block lg:col-span-5 sticky top-24">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-rosewood-600 mb-3 text-center">
              Live Interactive Preview
            </p>
            <div className="rounded-[2.25rem] p-2 bg-white shadow-luxe border border-rosewood-200/70">
              <SurpriseExperience surprise={previewSurprise} isPreview />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Live Preview Modal */}
      {mobilePreviewOpen && (
        <div
          className="fixed inset-0 z-[95] bg-rosewood-950/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full h-[100dvh] sm:h-auto sm:max-w-md sm:max-h-[92dvh] overflow-y-auto rounded-none sm:rounded-[2rem]">
            <SurpriseExperience
              surprise={previewSurprise}
              isPreview
              onClosePreview={() => setMobilePreviewOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
