"use client";

import { useRef, useState } from "react";
import { Check, Loader2, Upload, Database, Sparkles, ShieldCheck, Trash2 } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { compressImageFile } from "@/lib/image-compress";
import type { Language, RuntimeStatus, StudioSettings } from "@/lib/types";
import { StudioShell } from "./StudioShell";

interface SettingsClientProps {
  initialSettings: StudioSettings;
  runtime: RuntimeStatus;
}

export function SettingsClient({ initialSettings, runtime }: SettingsClientProps) {
  const [language, setLanguage] = useState<Language>(initialSettings.defaultLanguage);
  const [studioName, setStudioName] = useState(initialSettings.studioName);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [logoUrl, setLogoUrl] = useState<string | null>(initialSettings.logoUrl);
  const [whatsappPhone, setWhatsappPhone] = useState(initialSettings.whatsappPhone);
  const [defaultLanguage, setDefaultLanguage] = useState<Language>(
    initialSettings.defaultLanguage
  );
  const [newPassword, setNewPassword] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const t = getDictionary(language);

  async function handleLogoUpload(file: File | undefined) {
    if (!file) return;
    setUploadingLogo(true);
    try {
      const compressed = await compressImageFile(file, 512, 0.88);
      const formData = new FormData();
      formData.append("file", compressed);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = (await res.json()) as { url: string };
        setLogoUrl(data.url);
      }
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studioName,
          tagline,
          logoUrl,
          whatsappPhone,
          defaultLanguage,
          dashboardPassword: newPassword.trim() || undefined,
        }),
      });
      if (res.ok) {
        setSaved(true);
        setNewPassword("");
        setLanguage(defaultLanguage);
        setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <StudioShell
      studioName={studioName}
      logoUrl={logoUrl}
      language={language}
      onLanguageChange={setLanguage}
      runtime={runtime}
    >
      <div className="max-w-2xl space-y-8">
        <div>
          <h1 className="font-serif text-4xl font-medium text-[#1C1917]">
            {t.settings.heading}
          </h1>
          <p className="text-sm text-[#6E655E] mt-1">{t.settings.subheading}</p>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E6DFD6] rounded-2xl p-6 sm:p-8 space-y-6"
        >
          {/* Logo upload */}
          <div className="flex items-center gap-5">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={studioName}
                className="w-16 h-16 rounded-full object-cover border border-[#E6DFD6]"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#1C1917] text-[#FBF9F6] flex items-center justify-center font-serif text-xl tracking-wider">
                {studioName.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#6E655E]">
                {t.settings.logo}
              </p>
              <div className="flex items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploadingLogo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DDD5CA] text-xs font-medium text-[#1C1917] hover:border-[#1C1917]"
                >
                  {uploadingLogo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {t.settings.uploadLogo}
                </button>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl(null)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-[#B65F43] hover:bg-[#F8EAE4]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.settings.removeLogo}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                {t.settings.studioName}
              </label>
              <input
                type="text"
                required
                value={studioName}
                onChange={(e) => setStudioName(e.target.value)}
                className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                {t.settings.defaultLanguage}
              </label>
              <select
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value as Language)}
                className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
              >
                <option value="en">English</option>
                <option value="sv">Svenska (Swedish)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
              {t.settings.tagline}
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
              {t.settings.whatsappPhone}
            </label>
            <input
              type="tel"
              value={whatsappPhone}
              onChange={(e) => setWhatsappPhone(e.target.value)}
              placeholder="+46701234567"
              className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
            />
            <p className="text-[11px] text-[#78716C] mt-1">{t.settings.whatsappHint}</p>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
              {t.settings.dashboardPassword}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              disabled={runtime.hasEnvPassword}
              className="w-full rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2 text-sm disabled:opacity-60 focus:outline-none focus:border-[#1C1917]"
            />
            {runtime.hasEnvPassword && (
              <p className="text-[11px] text-[#8B6120] mt-1">{t.settings.passwordEnvNote}</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#EFE9E1]">
            <div>
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4D6B59]">
                  <Check className="w-4 h-4" />
                  {t.settings.savedToast}
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-6 py-2.5 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? t.common.saving : t.common.save}
            </button>
          </div>
        </form>

        {/* Free-Tier Runtime Status */}
        <div className="bg-white border border-[#E6DFD6] rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
            {t.settings.runtimeHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[#EFE9E1] bg-[#FBF9F6] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-medium text-[#1C1917]">
                <Database className="w-3.5 h-3.5 text-[#4D6B59]" />
                Storage &amp; DB
              </div>
              <p className="text-[#6E655E]">
                {runtime.storageMode === "supabase"
                  ? "Supabase Free Tier Connected"
                  : "Local Preview (.local-data)"}
              </p>
            </div>
            <div className="rounded-xl border border-[#EFE9E1] bg-[#FBF9F6] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-medium text-[#1C1917]">
                <Sparkles className="w-3.5 h-3.5 text-[#B65F43]" />
                AI Pose Engine
              </div>
              <p className="text-[#6E655E]">
                {runtime.aiMode === "gemini"
                  ? "Google Gemini Free Tier"
                  : "Local Curated Preview"}
              </p>
            </div>
            <div className="rounded-xl border border-[#EFE9E1] bg-[#FBF9F6] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-medium text-[#1C1917]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#A6752B]" />
                AI Photo Fallback
              </div>
              <p className="text-[#6E655E]">
                {runtime.photoAiMode === "cloudflare"
                  ? "Cloudflare FLUX Free (10k/day)"
                  : runtime.photoAiMode === "huggingface"
                    ? "Hugging Face Inference"
                    : "Bundled Faceless Studio Pack"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </StudioShell>
  );
}
