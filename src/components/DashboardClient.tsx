"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Heart,
  HelpCircle,
  MessageSquare,
  Calendar,
  MapPin,
  Lock,
  Copy,
  Check,
  X,
  Loader2,
  ClipboardCheck,
  ExternalLink,
  ImagePlus,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type { Language, RuntimeStatus, ShootStatus, ShootSummary } from "@/lib/types";
import { StudioShell } from "./StudioShell";
import { PoseVisual } from "./PoseVisual";

interface DashboardClientProps {
  initialShoots: ShootSummary[];
  studioName: string;
  logoUrl: string | null;
  defaultLanguage: Language;
  runtime: RuntimeStatus;
}

const STATUS_STYLES: Record<ShootStatus, string> = {
  draft: "bg-[#F3EEE8] text-[#6E655E] border-[#E6DFD6]",
  in_review: "bg-[#F9F2E4] text-[#8B6120] border-[#EAE0C8]",
  submitted: "bg-[#EAF1EC] text-[#355240] border-[#CFE0D4]",
};

export function DashboardClient({
  initialShoots,
  studioName,
  logoUrl,
  defaultLanguage,
  runtime,
}: DashboardClientProps) {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [shoots, setShoots] = useState<ShootSummary[]>(initialShoots);
  const [statusFilter, setStatusFilter] = useState<ShootStatus | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Create modal fields
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [shootDate, setShootDate] = useState("");
  const [location, setLocation] = useState("");
  const [portalLang, setPortalLang] = useState<Language>(defaultLanguage);
  const [pinCode, setPinCode] = useState("");
  const [firstLookTitle, setFirstLookTitle] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [allowClientUploads, setAllowClientUploads] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const t = getDictionary(language);

  const filteredShoots =
    statusFilter === "all" ? shoots : shoots.filter((s) => s.status === statusFilter);

  function handleCopyShareLink(e: React.MouseEvent, shoot: ShootSummary) {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/share/${shoot.shareToken}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(shoot.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  async function handleCreateShoot(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (pinCode.trim() && !/^\d{4}$/.test(pinCode.trim())) {
      setFormError("PIN must be exactly 4 digits, or left blank.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/shoots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          clientName,
          shootDate: shootDate || null,
          location,
          language: portalLang,
          pinCode: pinCode.trim() || null,
          allowClientUploads,
          firstLookTitle: firstLookTitle.trim() || undefined,
          welcomeMessage: welcomeMessage.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { shoot?: { id: string }; error?: string };
      if (!res.ok || !data.shoot) {
        setFormError(data.error || "Could not create shoot board.");
        return;
      }
      setModalOpen(false);
      router.push(`/shoots/${data.shoot.id}`);
    } finally {
      setCreating(false);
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
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-4xl font-medium text-[#1C1917]">
            {t.dashboard.heading}
          </h1>
          <p className="text-sm text-[#6E655E] mt-1">{t.dashboard.subheading}</p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#332E2A] transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t.dashboard.newShoot}
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {(["all", "draft", "in_review", "submitted"] as const).map((status) => {
          const count =
            status === "all"
              ? shoots.length
              : shoots.filter((s) => s.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs border transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? "bg-[#1C1917] text-white border-[#1C1917] font-medium"
                  : "bg-white text-[#575049] border-[#E6DFD6] hover:border-[#B8ACA0]"
              }`}
            >
              <span>{status === "all" ? t.common.all : t.status[status]}</span>
              <span
                className={`text-[11px] ${
                  statusFilter === status ? "text-white/70" : "text-[#9E948B]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Shoot Grid */}
      {filteredShoots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CFC3] bg-white/70 p-12 text-center space-y-3">
          <h2 className="font-serif text-2xl text-[#1C1917]">{t.dashboard.emptyTitle}</h2>
          <p className="text-sm text-[#6E655E] max-w-md mx-auto">{t.dashboard.emptyDesc}</p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2.5 text-sm font-medium mt-2"
          >
            <Plus className="w-4 h-4" />
            {t.dashboard.newShoot}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredShoots.map((shoot) => (
            <div
              key={shoot.id}
              className="editorial-card rounded-2xl overflow-hidden flex flex-col"
            >
              <Link href={`/shoots/${shoot.id}`} className="block relative group">
                <PoseVisual
                  imageUrl={shoot.coverImageUrl}
                  svgSketch={shoot.coverSvgSketch}
                  title={shoot.title}
                  aspectClass="aspect-[16/10]"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border backdrop-blur-xs ${STATUS_STYLES[shoot.status]}`}
                  >
                    {t.status[shoot.status]}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase bg-white/90 text-[#443E38] border border-[#E6DFD6]">
                    {shoot.language}
                  </span>
                  {shoot.pinCode && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/90 text-[#443E38] border border-[#E6DFD6]">
                      <Lock className="w-2.5 h-2.5" />
                      {t.dashboard.pinProtected}
                    </span>
                  )}
                </div>
              </Link>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <Link href={`/shoots/${shoot.id}`} className="block group">
                    <p className="text-[11px] uppercase tracking-widest text-[#8A7F75]">
                      {shoot.clientName}
                    </p>
                    <h2 className="font-serif text-2xl font-medium text-[#1C1917] group-hover:text-[#B65F43] transition-colors mt-0.5 leading-snug">
                      {shoot.title}
                    </h2>
                  </Link>

                  <div className="mt-2.5 space-y-1 text-xs text-[#6E655E]">
                    {shoot.shootDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#9E948B]" />
                        <span>{shoot.shootDate}</span>
                      </div>
                    )}
                    {shoot.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#9E948B] shrink-0" />
                        <span className="truncate">{shoot.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Review metrics */}
                <div className="space-y-3 pt-3 border-t border-[#F0EAE2]">
                  <div className="flex items-center justify-between text-xs text-[#6E655E]">
                    <span>
                      {shoot.lookCount} {shoot.lookCount === 1 ? "Look" : t.dashboard.looksCount} ·{" "}
                      {shoot.poseCount} {t.dashboard.posesCount}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 text-[#4D6B59] font-medium">
                        <Heart className="w-3.5 h-3.5 fill-[#4D6B59]/15" />
                        {shoot.loveCount}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#A6752B] font-medium">
                        <HelpCircle className="w-3.5 h-3.5" />
                        {shoot.maybeCount}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#6E655E]">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {shoot.commentCount}
                      </span>
                      {shoot.inspirationCount > 0 && (
                        <span
                          title={t.builder.clientInspirationsTitle}
                          className="inline-flex items-center gap-1 text-[#B65F43] font-medium"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          {shoot.inspirationCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleCopyShareLink(e, shoot)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DDD5CA] bg-[#FBF9F6] hover:border-[#1C1917] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors"
                    >
                      {copiedId === shoot.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#4D6B59]" />
                          {t.common.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          {t.common.copyLink}
                        </>
                      )}
                    </button>

                    <Link
                      href={`/shoots/${shoot.id}/shoot-day`}
                      title={t.common.shootDayMode}
                      className="inline-flex items-center justify-center p-2 rounded-full border border-[#DDD5CA] bg-white hover:border-[#1C1917] text-[#443E38] transition-colors"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href={`/share/${shoot.shareToken}`}
                      target="_blank"
                      title={t.common.previewClient}
                      className="inline-flex items-center justify-center p-2 rounded-full border border-[#DDD5CA] bg-white hover:border-[#1C1917] text-[#443E38] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create New Shoot Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-4">
          <div className="bg-[#FBF9F6] border border-[#E6DFD6] rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-[#E6DFD6] bg-white flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                {t.dashboard.createModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-[#6E655E] hover:bg-[#F3EEE8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateShoot} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.dashboard.shootTitle} *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.dashboard.shootTitlePlaceholder}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                    {t.dashboard.clientName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={t.dashboard.clientNamePlaceholder}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                    {t.dashboard.shootDate}
                  </label>
                  <input
                    type="date"
                    value={shootDate}
                    onChange={(e) => setShootDate(e.target.value)}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.dashboard.location}
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t.dashboard.locationPlaceholder}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                    {t.dashboard.portalLanguage}
                  </label>
                  <select
                    value={portalLang}
                    onChange={(e) => setPortalLang(e.target.value as Language)}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                  >
                    <option value="en">English</option>
                    <option value="sv">Svenska (Swedish)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                    {t.dashboard.pinLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder={t.dashboard.pinPlaceholder}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm tracking-widest focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.dashboard.firstLookLabel}
                </label>
                <input
                  type="text"
                  value={firstLookTitle}
                  onChange={(e) => setFirstLookTitle(e.target.value)}
                  placeholder={t.dashboard.firstLookPlaceholder}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.dashboard.welcomeLabel} ({t.common.optional})
                </label>
                <textarea
                  rows={2}
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-[#E6DFD6] bg-white px-3.5 py-2.5 text-xs text-[#443E38] cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowClientUploads}
                  onChange={(e) => setAllowClientUploads(e.target.checked)}
                  className="rounded border-[#CFC6BA] accent-[#1C1917]"
                />
                <span>{t.dashboard.allowClientUploadsLabel}</span>
              </label>

              {formError && <p className="text-xs text-[#B65F43]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6DFD6]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full text-sm text-[#6E655E] hover:bg-[#F3EEE8]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-60"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  {t.dashboard.createButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StudioShell>
  );
}
