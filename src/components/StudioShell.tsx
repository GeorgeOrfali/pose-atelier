"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Camera, FolderHeart, Settings, LogOut, Sparkles } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type { Language, RuntimeStatus } from "@/lib/types";

interface StudioShellProps {
  studioName: string;
  logoUrl: string | null;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  runtime?: RuntimeStatus;
  children: React.ReactNode;
}

export function StudioShell({
  studioName,
  logoUrl,
  language,
  onLanguageChange,
  runtime,
  children,
}: StudioShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const t = getDictionary(language);

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    { href: "/", label: t.common.shoots, icon: Camera, active: pathname === "/" || pathname.startsWith("/shoots") },
    { href: "/library", label: t.common.library, icon: FolderHeart, active: pathname.startsWith("/library") },
    { href: "/settings", label: t.common.settings, icon: Settings, active: pathname.startsWith("/settings") },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F6]">
      <header className="sticky top-0 z-30 border-b border-[#E6DFD6] bg-[#FBF9F6]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={studioName}
                  className="h-8 w-8 rounded-full object-cover border border-[#E6DFD6]"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-[#1C1917] text-[#FBF9F6] flex items-center justify-center text-xs font-serif tracking-wider shrink-0">
                  {studioName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="font-serif text-xl font-medium tracking-tight text-[#1C1917] whitespace-nowrap">
                {studioName}
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                      item.active
                        ? "bg-[#1C1917] text-[#FBF9F6] font-medium"
                        : "text-[#575049] hover:text-[#1C1917] hover:bg-[#F3EEE8]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {runtime && (
              <span
                title={
                  runtime.storageMode === "supabase"
                    ? "Connected to Supabase"
                    : "Running in zero-config Local Preview Mode"
                }
                className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                  runtime.storageMode === "supabase"
                    ? "bg-[#EAF1EC] text-[#355240] border-[#CFE0D4]"
                    : "bg-[#F9F2E4] text-[#8B6120] border-[#EAE0C8]"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {runtime.storageMode === "supabase"
                  ? t.common.supabaseLiveBadge
                  : t.common.localPreviewBadge}
              </span>
            )}

            {/* EN / SV Language Switcher */}
            <div className="inline-flex items-center rounded-full border border-[#E6DFD6] bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => onLanguageChange("en")}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  language === "en"
                    ? "bg-[#1C1917] text-white font-medium"
                    : "text-[#6E655E] hover:text-[#1C1917]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange("sv")}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  language === "sv"
                    ? "bg-[#1C1917] text-white font-medium"
                    : "text-[#6E655E] hover:text-[#1C1917]"
                }`}
              >
                SV
              </button>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              title={t.common.signOut}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs text-[#6E655E] hover:text-[#1C1917] hover:bg-[#F3EEE8] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.common.signOut}</span>
            </button>
          </div>
        </div>

        {/* Mobile bottom-of-header nav */}
        <div className="md:hidden border-t border-[#EFE9E1] px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
                  item.active
                    ? "bg-[#1C1917] text-[#FBF9F6] font-medium"
                    : "text-[#575049] bg-[#F3EEE8]/70"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
