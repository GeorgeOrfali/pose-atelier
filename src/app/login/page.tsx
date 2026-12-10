"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type { Language, RuntimeStatus } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [studioName, setStudioName] = useState("Atelier Nord");
  const [tagline, setTagline] = useState("Editorial Portrait & Storyboard Studio");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [runtime, setRuntime] = useState<RuntimeStatus | null>(null);

  const t = getDictionary(language);

  useEffect(() => {
    fetch("/api/auth/login")
      .then((r) => r.json())
      .then(
        (data: {
          authenticated?: boolean;
          runtime?: RuntimeStatus;
          configError?: string;
          studio?: {
            studioName: string;
            tagline: string;
            logoUrl: string | null;
            defaultLanguage: Language;
          };
        }) => {
          if (data.authenticated) {
            router.replace("/");
            return;
          }
          if (data.studio) {
            setStudioName(data.studio.studioName);
            setTagline(data.studio.tagline);
            setLogoUrl(data.studio.logoUrl);
            setLanguage(data.studio.defaultLanguage);
          }
          if (data.runtime) setRuntime(data.runtime);
          if (data.configError) {
            setError(`Database error: ${data.configError}`);
          }
        }
      )
      .catch(() => {});
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        if (res.status >= 500 && errData.error) {
          setError(errData.error);
        } else {
          setError(t.login.invalidError);
        }
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError(t.login.invalidError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FBF9F6] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="flex justify-end">
          <div className="inline-flex items-center rounded-full border border-[#E6DFD6] bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2.5 py-0.5 rounded-full ${
                language === "en" ? "bg-[#1C1917] text-white font-medium" : "text-[#6E655E]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("sv")}
              className={`px-2.5 py-0.5 rounded-full ${
                language === "sv" ? "bg-[#1C1917] text-white font-medium" : "text-[#6E655E]"
              }`}
            >
              SV
            </button>
          </div>
        </div>

        <div className="text-center space-y-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={studioName}
              className="w-16 h-16 rounded-full object-cover mx-auto border border-[#E6DFD6]"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-[#1C1917] text-[#FBF9F6] flex items-center justify-center font-serif text-xl tracking-wider mx-auto">
              {studioName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-serif text-4xl font-medium text-[#1C1917]">{studioName}</h1>
            {tagline && <p className="text-xs tracking-widest uppercase text-[#78716C] mt-1">{tagline}</p>}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E6DFD6] rounded-2xl p-7 shadow-xs space-y-5"
        >
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-medium text-[#1C1917]">{t.login.title}</h2>
            <p className="text-xs text-[#6E655E] leading-relaxed">{t.login.subtitle}</p>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
              {t.login.passwordLabel}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9E948B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.login.passwordPlaceholder}
                className="w-full rounded-xl border border-[#DDD5CA] bg-[#FBF9F6] pl-10 pr-4 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
              />
            </div>
          </div>

          {error && <p className="text-xs text-[#B65F43]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1917] text-white py-2.5 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-60 transition-colors"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {t.login.submit}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {runtime?.storageMode === "local" && !runtime.hasEnvPassword && (
            <div className="rounded-xl bg-[#F9F2E4] border border-[#EAE0C8] px-3.5 py-2.5 text-xs text-[#8B6120] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {t.login.localHint} <code className="font-mono font-semibold">studio1234</code>
              </span>
              <button
                type="button"
                onClick={() => setPassword("studio1234")}
                className="underline font-medium shrink-0"
              >
                Fill
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
