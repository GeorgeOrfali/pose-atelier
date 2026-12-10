"use client";

import { useState } from "react";
import { Sparkles, X, Check, Loader2, Wand2, EyeOff, RefreshCw } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type { GeneratedPoseSuggestion, Language } from "@/lib/types";
import { PoseVisual } from "./PoseVisual";

interface AiPoseModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  defaultTargetLanguage?: Language;
  showSaveToLibraryToggle?: boolean;
  onConfirm: (
    poses: GeneratedPoseSuggestion[],
    saveToLibrary: boolean
  ) => Promise<void>;
}

const SHOOT_TYPES = [
  "Editorial Portrait",
  "Couples / Engagement",
  "Personal Branding",
  "Fashion / Lookbook",
  "Maternity",
  "Studio Beauty / Close-Up",
];

const SUBJECT_OPTIONS = ["1 person", "2 people (Couple)", "Small group (3+)"];

export function AiPoseModal({
  open,
  onClose,
  language,
  defaultTargetLanguage,
  showSaveToLibraryToggle = true,
  onConfirm,
}: AiPoseModalProps) {
  const t = getDictionary(language);
  const [shootType, setShootType] = useState(SHOOT_TYPES[0]);
  const [subjectCount, setSubjectCount] = useState(SUBJECT_OPTIONS[0]);
  const [setting, setSetting] = useState("");
  const [vibe, setVibe] = useState("");
  const [visualStyle, setVisualStyle] = useState<
    "faceless_illustration" | "editorial_photo" | "sketch"
  >("faceless_illustration");
  const [count, setCount] = useState(4);
  const [poseLang, setPoseLang] = useState<Language>(defaultTargetLanguage ?? language);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [provider, setProvider] = useState<"gemini" | "local_preview" | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [imageNotice, setImageNotice] = useState<string | null>(null);
  const [loadingImageIndices, setLoadingImageIndices] = useState<Set<number>>(new Set());
  const [results, setResults] = useState<GeneratedPoseSuggestion[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [saveToLibrary, setSaveToLibrary] = useState(true);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function fetchSinglePoseImage(
    idx: number,
    pose: GeneratedPoseSuggestion,
    style: "faceless_illustration" | "editorial_photo"
  ) {
    setLoadingImageIndices((prev) => new Set(prev).add(idx));
    try {
      const res = await fetch("/api/ai/pose-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: pose.imagePrompt || `${pose.title}, ${pose.clientCue}`,
          style,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        imageUrl?: string;
        error?: string;
      };
      if (res.ok && data.imageUrl) {
        setResults((prev) =>
          prev.map((item, i) => (i === idx ? { ...item, imageUrl: data.imageUrl! } : item))
        );
      } else if (data.error) {
        setImageNotice(data.error);
      }
    } catch {
      // Keep fallback studio illustration quietly
    } finally {
      setLoadingImageIndices((prev) => {
        const next = new Set(prev);
        next.delete(idx);
        return next;
      });
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    setImageNotice(null);
    const useLiveImages =
      visualStyle === "faceless_illustration" || visualStyle === "editorial_photo";

    try {
      const res = await fetch("/api/ai/poses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shootType,
          subjectCount,
          setting,
          vibe,
          visualStyle,
          language: poseLang,
          count,
          skipLiveImages: useLiveImages,
        }),
      });
      if (!res.ok) throw new Error("Generation failed");
      const data = (await res.json()) as {
        suggestions: GeneratedPoseSuggestion[];
        provider: "gemini" | "local_preview";
        imageNotice?: string;
        fallbackReason?: string;
      };
      setResults(data.suggestions);
      setProvider(data.provider);
      setFallbackReason(data.fallbackReason ?? null);
      setImageNotice(data.imageNotice ?? null);
      setSelectedIndices(new Set(data.suggestions.map((_, i) => i)));
      setGenerating(false);

      // Stream each card's live illustration independently so requests never time out
      if (useLiveImages) {
        const styleMode: "faceless_illustration" | "editorial_photo" =
          visualStyle === "editorial_photo" ? "editorial_photo" : "faceless_illustration";
        data.suggestions.forEach((pose, idx) => {
          void fetchSinglePoseImage(idx, pose, styleMode);
        });
      }
    } catch {
      setError("Could not generate pose ideas. Please try again.");
      setGenerating(false);
    }
  }

  function toggleIndex(idx: number) {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  async function handleRegenerateImage(e: React.MouseEvent, idx: number) {
    e.stopPropagation();
    const pose = results[idx];
    if (!pose) return;
    setImageNotice(null);
    const styleMode: "faceless_illustration" | "editorial_photo" =
      visualStyle === "editorial_photo" ? "editorial_photo" : "faceless_illustration";
    await fetchSinglePoseImage(idx, pose, styleMode);
  }

  async function handleConfirm() {
    const chosen = results.filter((_, i) => selectedIndices.has(i));
    if (chosen.length === 0) return;
    setSaving(true);
    try {
      await onConfirm(chosen, saveToLibrary);
      setResults([]);
      setSelectedIndices(new Set());
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.ai.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-3 sm:p-6"
    >
      <div className="bg-[#FBF9F6] border border-[#E6DFD6] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E6DFD6] bg-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#F8EAE4] text-[#B65F43] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#1C1917] leading-tight">
                {t.ai.title}
              </h2>
              <p className="text-xs text-[#6E655E]">{t.ai.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#6E655E] hover:bg-[#F3EEE8] hover:text-[#1C1917]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form onSubmit={handleGenerate} className="space-y-4 bg-white border border-[#E6DFD6] rounded-xl p-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                  {t.ai.shootType}
                </label>
                <select
                  value={shootType}
                  onChange={(e) => setShootType(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
                >
                  {SHOOT_TYPES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                  {t.ai.subjectCount}
                </label>
                <select
                  value={subjectCount}
                  onChange={(e) => setSubjectCount(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
                >
                  {SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                  {t.ai.countLabel} &amp; Language
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-24 rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
                  >
                    {[2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} poses
                      </option>
                    ))}
                  </select>
                  <select
                    value={poseLang}
                    onChange={(e) => setPoseLang(e.target.value as Language)}
                    className="flex-1 rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
                  >
                    <option value="en">English</option>
                    <option value="sv">Svenska</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                  {t.ai.setting}
                </label>
                <input
                  type="text"
                  value={setting}
                  onChange={(e) => setSetting(e.target.value)}
                  placeholder={t.ai.settingPlaceholder}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A39A91] focus:outline-none focus:border-[#1C1917]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                  {t.ai.vibe}
                </label>
                <input
                  type="text"
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value)}
                  placeholder={t.ai.vibePlaceholder}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A39A91] focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                {t.ai.visualStyle}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setVisualStyle("faceless_illustration")}
                  className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all ${
                    visualStyle === "faceless_illustration"
                      ? "border-[#1C1917] bg-[#1C1917] text-white font-medium"
                      : "border-[#DDD5CA] bg-[#FBF9F6] text-[#443E38] hover:border-[#B8ACA0]"
                  }`}
                >
                  {t.ai.facelessOption}
                </button>
                <button
                  type="button"
                  onClick={() => setVisualStyle("editorial_photo")}
                  className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all ${
                    visualStyle === "editorial_photo"
                      ? "border-[#1C1917] bg-[#1C1917] text-white font-medium"
                      : "border-[#DDD5CA] bg-[#FBF9F6] text-[#443E38] hover:border-[#B8ACA0]"
                  }`}
                >
                  {t.ai.photoOption}
                </button>
                <button
                  type="button"
                  onClick={() => setVisualStyle("sketch")}
                  className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all ${
                    visualStyle === "sketch"
                      ? "border-[#1C1917] bg-[#1C1917] text-white font-medium"
                      : "border-[#DDD5CA] bg-[#FBF9F6] text-[#443E38] hover:border-[#B8ACA0]"
                  }`}
                >
                  {t.ai.sketchOption}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              {error ? <p className="text-xs text-[#B65F43]">{error}</p> : <span />}
              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-60 transition-colors"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t.ai.generating}
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    {t.ai.generateButton}
                  </>
                )}
              </button>
            </div>
          </form>

          {provider && (
            <div className="space-y-2">
              <div
                className={`rounded-xl px-4 py-2.5 text-xs border flex items-center gap-2 ${
                  provider === "gemini"
                    ? "bg-[#EAF1EC] border-[#CFE0D4] text-[#355240]"
                    : "bg-[#F9F2E4] border-[#EAE0C8] text-[#8B6120]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {provider === "gemini"
                    ? t.ai.geminiAiBanner
                    : fallbackReason
                      ? `Fallback preview active (${fallbackReason})`
                      : t.ai.localAiBanner}
                </span>
              </div>
              {imageNotice && (
                <div className="rounded-xl px-4 py-2 text-xs border bg-[#F9F2E4] border-[#EAE0C8] text-[#8B6120]">
                  {imageNotice}
                </div>
              )}
            </div>
          )}

          {results.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {results.map((pose, idx) => {
                const selected = selectedIndices.has(idx);
                return (
                  <div
                    key={`${pose.title}-${idx}`}
                    onClick={() => toggleIndex(idx)}
                    className={`cursor-pointer rounded-xl overflow-hidden bg-white border-2 transition-all flex flex-col ${
                      selected
                        ? "border-[#1C1917] shadow-md"
                        : "border-[#E6DFD6] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div className="relative">
                      <PoseVisual
                        imageUrl={pose.imageUrl}
                        svgSketch={pose.svgSketch}
                        title={pose.title}
                        aspectClass="aspect-[4/5]"
                      />
                      {loadingImageIndices.has(idx) && (
                        <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-xs text-[#575049]">
                          <Loader2 className="w-5 h-5 animate-spin text-[#1C1917]" />
                          <span>Illustrating pose...</span>
                        </div>
                      )}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        {visualStyle !== "sketch" && (
                          <button
                            type="button"
                            disabled={loadingImageIndices.has(idx)}
                            onClick={(e) => handleRegenerateImage(e, idx)}
                            title="Regenerate picture"
                            className="h-7 px-2.5 rounded-full bg-white/95 hover:bg-white text-[#1C1917] border border-[#DDD5CA] inline-flex items-center gap-1 text-[11px] font-medium shadow-xs disabled:opacity-60"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${loadingImageIndices.has(idx) ? "animate-spin" : ""}`}
                            />
                            {loadingImageIndices.has(idx) ? "..." : "Retry"}
                          </button>
                        )}
                        <button
                          type="button"
                          className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                            selected
                              ? "bg-[#1C1917] text-white border-[#1C1917]"
                              : "bg-white/90 text-transparent border-[#CFC6BA]"
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 flex flex-wrap gap-1">
                        {pose.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/90 text-[#443E38] border border-[#E6DFD6]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 space-y-2 flex-1">
                      <h3 className="font-serif text-lg font-medium text-[#1C1917] leading-snug">
                        {pose.title}
                      </h3>
                      <p className="text-xs text-[#443E38] leading-relaxed">{pose.clientCue}</p>
                      <div className="pt-2 mt-2 border-t border-[#F0EAE2] flex items-start gap-1.5 text-[11px] text-[#78716C]">
                        <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A6752B]" />
                        <span>{pose.photographerNote}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {results.length > 0 && (
          <div className="px-6 py-4 border-t border-[#E6DFD6] bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            {showSaveToLibraryToggle ? (
              <label className="inline-flex items-center gap-2 text-xs text-[#443E38] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToLibrary}
                  onChange={(e) => setSaveToLibrary(e.target.checked)}
                  className="rounded border-[#CFC6BA] accent-[#1C1917]"
                />
                {t.ai.saveSelectedToLibrary}
              </label>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-sm text-[#6E655E] hover:bg-[#F3EEE8]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={selectedIndices.size === 0 || saving}
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-50"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {t.ai.addSelected} ({selectedIndices.size})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
