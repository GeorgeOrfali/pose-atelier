"use client";

import { useRef, useState } from "react";
import {
  Heart,
  HelpCircle,
  XCircle,
  MessageSquare,
  Send,
  CheckCircle2,
  Lock,
  Calendar,
  MapPin,
  X,
  Copy,
  Check,
  Loader2,
  MessageCircle,
  Smartphone,
  Upload,
  ImagePlus,
  Trash2,
} from "lucide-react";
import {
  buildNotificationSummaryText,
  buildSmsUrl,
  buildWhatsAppUrl,
  getDictionary,
} from "@/lib/i18n";
import { compressImageFile } from "@/lib/image-compress";
import type {
  ClientInspiration,
  Language,
  PoseComment,
  PoseVote,
  PublicShoot,
} from "@/lib/types";
import { PoseVisual } from "./PoseVisual";

interface PinGateMeta {
  title: string;
  clientName: string;
  language: Language;
  studio: {
    studioName: string;
    tagline: string;
    logoUrl: string | null;
  };
}

interface ClientPortalProps {
  token: string;
  requiresPin: boolean;
  pinGateMeta: PinGateMeta | null;
  initialShoot: PublicShoot | null;
}

export function ClientPortal({
  token,
  requiresPin: initialRequiresPin,
  pinGateMeta,
  initialShoot,
}: ClientPortalProps) {
  const [requiresPin, setRequiresPin] = useState(initialRequiresPin);
  const [shoot, setShoot] = useState<PublicShoot | null>(initialShoot);
  const [language, setLanguage] = useState<Language>(
    initialShoot?.language ?? pinGateMeta?.language ?? "en"
  );

  // PIN state
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  // Review & comments state
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(
    initialShoot?.status === "submitted"
  );
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [lightboxPose, setLightboxPose] = useState<{
    title: string;
    subtitle?: string;
    imageUrl?: string | null;
    svgSketch?: string | null;
  } | null>(null);

  // Client inspiration upload state
  const inspInputRef = useRef<HTMLInputElement>(null);
  const [inspFile, setInspFile] = useState<File | null>(null);
  const [inspPreview, setInspPreview] = useState<string | null>(null);
  const [inspNote, setInspNote] = useState("");
  const [uploadingInsp, setUploadingInsp] = useState(false);
  const [inspError, setInspError] = useState<string | null>(null);

  const t = getDictionary(language);

  async function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    setUnlocking(true);
    setPinError(null);
    try {
      const verifyRes = await fetch(`/api/public/shoots/${token}/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      if (!verifyRes.ok) {
        setPinError(t.client.pinError);
        return;
      }

      const shootRes = await fetch(`/api/public/shoots/${token}`);
      const data = (await shootRes.json()) as { requiresPin?: boolean; shoot?: PublicShoot };
      if (data.shoot) {
        setShoot(data.shoot);
        setLanguage(data.shoot.language);
        setJustSubmitted(data.shoot.status === "submitted");
        setRequiresPin(false);
      }
    } finally {
      setUnlocking(false);
    }
  }

  // PIN Gate Screen
  if (requiresPin && pinGateMeta) {
    return (
      <div className="min-h-screen bg-[#FBF9F6] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md space-y-7">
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
            {pinGateMeta.studio.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pinGateMeta.studio.logoUrl}
                alt={pinGateMeta.studio.studioName}
                className="w-16 h-16 rounded-full object-cover mx-auto border border-[#E6DFD6]"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#1C1917] text-[#FBF9F6] flex items-center justify-center font-serif text-xl tracking-wider mx-auto">
                {pinGateMeta.studio.studioName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <p className="text-xs uppercase tracking-[0.2em] text-[#8A7F75]">
              {pinGateMeta.studio.studioName}
            </p>
            <h1 className="font-serif text-4xl font-medium text-[#1C1917]">
              {pinGateMeta.title}
            </h1>
            <p className="text-xs text-[#6E655E]">
              {t.client.preparedFor}{" "}
              <span className="font-medium text-[#1C1917]">{pinGateMeta.clientName}</span>
            </p>
          </div>

          <form
            onSubmit={handlePinSubmit}
            className="bg-white border border-[#E6DFD6] rounded-2xl p-7 shadow-xs space-y-5 text-center"
          >
            <div className="w-10 h-10 rounded-full bg-[#F3EEE8] text-[#6E655E] flex items-center justify-center mx-auto">
              <Lock className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                {t.client.pinTitle}
              </h2>
              <p className="text-xs text-[#6E655E]">{t.client.pinSubtitle}</p>
            </div>

            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="• • • •"
              className="w-44 mx-auto block text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-[#DDD5CA] bg-[#FBF9F6] py-3 px-4 focus:outline-none focus:border-[#1C1917]"
            />

            {pinError && <p className="text-xs text-[#B65F43]">{pinError}</p>}

            <button
              type="submit"
              disabled={pinInput.length < 4 || unlocking}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1917] text-white py-2.5 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-50"
            >
              {unlocking && <Loader2 className="w-4 h-4 animate-spin" />}
              {t.client.pinUnlock}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!shoot) return null;

  const allPoses = shoot.looks.flatMap((l) => l.poses);
  const loveCount = allPoses.filter((p) => p.clientVote === "love").length;
  const maybeCount = allPoses.filter((p) => p.clientVote === "maybe").length;
  const passCount = allPoses.filter((p) => p.clientVote === "pass").length;
  const reviewedCount = loveCount + maybeCount + passCount;
  const commentCount = allPoses.reduce((sum, p) => sum + p.comments.length, 0);
  const progressPct = allPoses.length > 0 ? Math.round((reviewedCount / allPoses.length) * 100) : 0;

  async function handleVote(poseId: string, nextVote: PoseVote) {
    if (!shoot) return;
    const currentPose = allPoses.find((p) => p.id === poseId);
    const resolvedVote: PoseVote = currentPose?.clientVote === nextVote ? null : nextVote;

    // Optimistic update
    setShoot((prev) =>
      prev
        ? {
            ...prev,
            looks: prev.looks.map((l) => ({
              ...l,
              poses: l.poses.map((p) =>
                p.id === poseId ? { ...p, clientVote: resolvedVote } : p
              ),
            })),
          }
        : prev
    );

    await fetch(`/api/public/shoots/${token}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ poseId, vote: resolvedVote }),
    });
  }

  async function handleAddComment(poseId: string) {
    const body = (commentDrafts[poseId] ?? "").trim();
    if (!body || !shoot) return;

    const res = await fetch(`/api/public/shoots/${token}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ poseId, authorName: shoot.clientName, body }),
    });
    if (res.ok) {
      const data = (await res.json()) as { comment: PoseComment };
      setShoot((prev) =>
        prev
          ? {
              ...prev,
              looks: prev.looks.map((l) => ({
                ...l,
                poses: l.poses.map((p) =>
                  p.id === poseId ? { ...p, comments: [...p.comments, data.comment] } : p
                ),
              })),
            }
          : prev
      );
      setCommentDrafts((prev) => ({ ...prev, [poseId]: "" }));
    }
  }

  async function handleSubmitReview() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/shoots/${token}/submit`, {
        method: "POST",
      });
      if (res.ok) {
        setJustSubmitted(true);
        setShoot((prev) => (prev ? { ...prev, status: "submitted" } : prev));
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const summaryText = buildNotificationSummaryText({
    language,
    clientName: shoot.clientName,
    shootTitle: shoot.title,
    loveCount,
    maybeCount,
    passCount,
    commentCount,
  });

  const whatsappUrl = buildWhatsAppUrl(shoot.studio.whatsappPhone, summaryText);
  const smsUrl = buildSmsUrl(shoot.studio.whatsappPhone, summaryText);

  function handleCopySummary() {
    navigator.clipboard?.writeText(summaryText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 1800);
  }

  function handleSelectInspirationFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setInspError("Please select an image file.");
      return;
    }
    setInspError(null);
    setInspFile(file);
    setInspPreview(URL.createObjectURL(file));
  }

  async function handleUploadInspiration(e: React.FormEvent) {
    e.preventDefault();
    if (!inspFile || !shoot) return;
    setUploadingInsp(true);
    setInspError(null);
    try {
      const compressed = await compressImageFile(inspFile, 1600, 0.82);
      const formData = new FormData();
      formData.append("file", compressed);
      formData.append("note", inspNote.trim());
      formData.append("uploaderName", shoot.clientName);

      const res = await fetch(`/api/public/shoots/${token}/inspirations`, {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { inspiration?: ClientInspiration; error?: string };
      if (!res.ok || !data.inspiration) {
        setInspError(data.error || "Upload failed");
        return;
      }

      setShoot((prev) =>
        prev
          ? { ...prev, inspirations: [...(prev.inspirations ?? []), data.inspiration!] }
          : prev
      );
      setInspFile(null);
      setInspPreview(null);
      setInspNote("");
      if (inspInputRef.current) inspInputRef.current.value = "";
    } catch {
      setInspError("Could not upload photo. Please try again.");
    } finally {
      setUploadingInsp(false);
    }
  }

  async function handleRemoveInspiration(inspirationId: string) {
    const res = await fetch(`/api/public/shoots/${token}/inspirations/${inspirationId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setShoot((prev) =>
        prev
          ? {
              ...prev,
              inspirations: (prev.inspirations ?? []).filter((i) => i.id !== inspirationId),
            }
          : prev
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#FBF9F6] pb-28">
      {/* Editorial Studio Header */}
      <header className="border-b border-[#E6DFD6] bg-white/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {shoot.studio.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shoot.studio.logoUrl}
                alt={shoot.studio.studioName}
                className="w-8 h-8 rounded-full object-cover border border-[#E6DFD6]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#1C1917] text-[#FBF9F6] flex items-center justify-center font-serif text-xs tracking-wider shrink-0">
                {shoot.studio.studioName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-serif text-lg font-medium text-[#1C1917] leading-none truncate">
                {shoot.studio.studioName}
              </p>
              {shoot.studio.tagline && (
                <p className="text-[10px] uppercase tracking-widest text-[#8A7F75] truncate mt-0.5 hidden sm:block">
                  {shoot.studio.tagline}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#6E655E]">
              <span>
                {reviewedCount}/{allPoses.length} {t.client.reviewed}
              </span>
              <div className="w-20 h-1.5 rounded-full bg-[#ECE5DC] overflow-hidden">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-[#1C1917] transition-all duration-300"
                />
              </div>
            </div>

            <div className="inline-flex items-center rounded-full border border-[#E6DFD6] bg-[#FBF9F6] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2 py-0.5 rounded-full ${
                  language === "en" ? "bg-[#1C1917] text-white font-medium" : "text-[#6E655E]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage("sv")}
                className={`px-2 py-0.5 rounded-full ${
                  language === "sv" ? "bg-[#1C1917] text-white font-medium" : "text-[#6E655E]"
                }`}
              >
                SV
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 space-y-10">
        {/* Submitted Confirmation & WhatsApp/SMS Banner */}
        {justSubmitted && (
          <div className="rounded-2xl bg-[#EAF1EC] border border-[#C8DEC9] p-6 sm:p-7 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#355240] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
                  {t.client.submittedBannerTitle}
                </h2>
                <p className="text-sm text-[#355240] leading-relaxed">
                  {t.client.submittedBannerDesc}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#332E2A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                {t.client.sendWhatsApp}
              </a>

              <a
                href={smsUrl}
                className="inline-flex items-center gap-2 rounded-full border border-[#355240] bg-white text-[#1C1917] px-5 py-2.5 text-sm font-medium hover:bg-[#F3EEE8] transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                {t.client.sendSms}
              </a>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C8DEC9] bg-white/80 text-[#355240] px-4 py-2.5 text-xs font-medium hover:bg-white"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    {t.common.copied}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    {t.client.copySummary}
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Editorial Hero / Welcome */}
        <section className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-[#8A7F75]">
            {t.client.preparedFor} {shoot.clientName}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1C1917] leading-tight">
            {shoot.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#6E655E]">
            {shoot.shootDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#9E948B]" />
                {shoot.shootDate}
              </span>
            )}
            {shoot.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#9E948B]" />
                {shoot.location}
              </span>
            )}
            <span>
              {shoot.looks.length} {shoot.looks.length === 1 ? "Look" : t.client.looks} ·{" "}
              {allPoses.length} {t.client.poses}
            </span>
          </div>

          {shoot.welcomeMessage && (
            <p className="text-sm sm:text-base text-[#575049] leading-relaxed pt-2">
              {shoot.welcomeMessage}
            </p>
          )}
        </section>

        {/* Looks & Poses */}
        <div className="space-y-12">
          {shoot.looks.map((look, idx) => (
            <section key={look.id} className="space-y-5">
              <div className="border-b border-[#E6DFD6] pb-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#9E948B] block">
                    0{idx + 1}
                  </span>
                  <h2 className="font-serif text-3xl font-medium text-[#1C1917]">
                    {look.title}
                  </h2>
                </div>
                {look.description && (
                  <p className="text-xs sm:text-sm text-[#6E655E] max-w-md">{look.description}</p>
                )}
              </div>

              {look.poses.length === 0 ? (
                <p className="text-sm text-[#78716C] italic py-4">{t.client.noPosesYet}</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {look.poses.map((pose) => {
                    const commentsOpen =
                      expandedComments.has(pose.id) || pose.comments.length > 0;
                    return (
                      <article
                        key={pose.id}
                        className={`rounded-2xl overflow-hidden bg-white border transition-all flex flex-col ${
                          pose.clientVote === "love"
                            ? "border-[#4D6B59] shadow-sm"
                            : pose.clientVote === "maybe"
                              ? "border-[#C49A45]"
                              : pose.clientVote === "pass"
                                ? "border-[#E6DFD6] opacity-75"
                                : "border-[#E6DFD6]"
                        }`}
                      >
                        <PoseVisual
                          imageUrl={pose.imageUrl}
                          svgSketch={pose.svgSketch}
                          title={pose.title}
                          onClick={() =>
                            setLightboxPose({
                              title: pose.title,
                              subtitle: pose.clientCue,
                              imageUrl: pose.imageUrl,
                              svgSketch: pose.svgSketch,
                            })
                          }
                        />

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <h3 className="font-serif text-2xl font-medium text-[#1C1917] leading-snug">
                              {pose.title}
                            </h3>
                            {pose.clientCue && (
                              <p className="text-xs sm:text-[13px] text-[#575049] leading-relaxed">
                                {pose.clientCue}
                              </p>
                            )}
                          </div>

                          <div className="space-y-3 pt-2">
                            {/* 3-State Vote Selector */}
                            <div className="grid grid-cols-3 gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleVote(pose.id, "love")}
                                className={`inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                                  pose.clientVote === "love"
                                    ? "bg-[#4D6B59] text-white border-[#4D6B59] shadow-xs"
                                    : "bg-[#FBF9F6] text-[#443E38] border-[#E6DFD6] hover:border-[#4D6B59]"
                                }`}
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${
                                    pose.clientVote === "love" ? "fill-white" : ""
                                  }`}
                                />
                                {t.votes.love}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleVote(pose.id, "maybe")}
                                className={`inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                                  pose.clientVote === "maybe"
                                    ? "bg-[#A6752B] text-white border-[#A6752B] shadow-xs"
                                    : "bg-[#FBF9F6] text-[#443E38] border-[#E6DFD6] hover:border-[#A6752B]"
                                }`}
                              >
                                <HelpCircle className="w-3.5 h-3.5" />
                                {t.votes.maybe}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleVote(pose.id, "pass")}
                                className={`inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                                  pose.clientVote === "pass"
                                    ? "bg-[#B65F43] text-white border-[#B65F43] shadow-xs"
                                    : "bg-[#FBF9F6] text-[#443E38] border-[#E6DFD6] hover:border-[#B65F43]"
                                }`}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                {t.votes.pass}
                              </button>
                            </div>

                            {/* Per-pose Comment Thread */}
                            <div className="pt-2 border-t border-[#F0EAE2] space-y-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedComments((prev) => {
                                    const next = new Set(prev);
                                    if (next.has(pose.id)) next.delete(pose.id);
                                    else next.add(pose.id);
                                    return next;
                                  })
                                }
                                className="inline-flex items-center gap-1.5 text-xs text-[#6E655E] hover:text-[#1C1917]"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                {t.client.notes}
                                {pose.comments.length > 0 ? ` (${pose.comments.length})` : ""}
                              </button>

                              {commentsOpen && (
                                <div className="space-y-2">
                                  {pose.comments.map((c) => (
                                    <div
                                      key={c.id}
                                      className={`rounded-lg px-3 py-2 text-xs ${
                                        c.authorRole === "client"
                                          ? "bg-[#F3EEE8] text-[#1C1917]"
                                          : "bg-[#1C1917] text-[#FBF9F6]"
                                      }`}
                                    >
                                      <p className="text-[10px] opacity-75 font-medium">
                                        {c.authorName}
                                      </p>
                                      <p className="mt-0.5 leading-relaxed">{c.body}</p>
                                    </div>
                                  ))}

                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      value={commentDrafts[pose.id] ?? ""}
                                      onChange={(e) =>
                                        setCommentDrafts((prev) => ({
                                          ...prev,
                                          [pose.id]: e.target.value,
                                        }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          handleAddComment(pose.id);
                                        }
                                      }}
                                      placeholder={t.client.addNotePlaceholder}
                                      className="flex-1 rounded-full border border-[#DDD5CA] bg-[#FBF9F6] px-3 py-1.5 text-xs focus:outline-none focus:border-[#1C1917]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleAddComment(pose.id)}
                                      className="p-1.5 rounded-full bg-[#1C1917] text-white hover:bg-[#332E2A]"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Optional Client Inspiration Upload Section */}
        {(shoot.allowClientUploads || (shoot.inspirations ?? []).length > 0) && (
          <section className="pt-4 space-y-6">
            <div className="border-b border-[#E6DFD6] pb-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#9E948B] block">
                  {shoot.clientName}
                </span>
                <h2 className="font-serif text-3xl font-medium text-[#1C1917]">
                  {t.client.inspirationHeading}
                </h2>
              </div>
              <span className="text-xs text-[#6E655E]">
                {(shoot.inspirations ?? []).length} / 8
              </span>
            </div>

            <p className="text-sm text-[#575049] max-w-2xl leading-relaxed">
              {t.client.inspirationSubheading}
            </p>

            {/* Upload card */}
            {shoot.allowClientUploads && (
              (shoot.inspirations ?? []).length >= 8 ? (
                <div className="rounded-2xl border border-[#E6DFD6] bg-white px-5 py-4 text-xs text-[#6E655E]">
                  {t.client.inspirationLimitReached}
                </div>
              ) : (
                <form
                  onSubmit={handleUploadInspiration}
                  className="rounded-2xl border border-[#E6DFD6] bg-white p-5 sm:p-6 space-y-4"
                >
                  <input
                    ref={inspInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleSelectInspirationFile(e.target.files?.[0])}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-4 items-center">
                    <div
                      onClick={() => inspInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleSelectInspirationFile(e.dataTransfer.files?.[0]);
                      }}
                      className="cursor-pointer rounded-xl border-2 border-dashed border-[#D6CDC2] hover:border-[#1C1917] bg-[#FBF9F6] aspect-[4/5] flex flex-col items-center justify-center p-3 text-center gap-2 overflow-hidden transition-colors"
                    >
                      {inspPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={inspPreview}
                          alt="Preview"
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-full bg-white border border-[#E6DFD6] flex items-center justify-center text-[#6E655E]">
                            <ImagePlus className="w-4 h-4" />
                          </div>
                          <span className="text-xs text-[#575049] leading-snug">
                            {t.client.inspirationDropCta}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="space-y-3">
                      <textarea
                        rows={3}
                        value={inspNote}
                        onChange={(e) => setInspNote(e.target.value)}
                        placeholder={t.client.inspirationNotePlaceholder}
                        className="w-full rounded-xl border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9E948B] focus:outline-none focus:border-[#1C1917]"
                      />

                      {inspError && <p className="text-xs text-[#B65F43]">{inspError}</p>}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => inspInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5CA] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1C1917]"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          {inspFile ? "Change photo" : t.client.inspirationDropCta}
                        </button>

                        <button
                          type="submit"
                          disabled={!inspFile || uploadingInsp}
                          className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2 text-xs font-medium hover:bg-[#332E2A] disabled:opacity-40 transition-colors"
                        >
                          {uploadingInsp ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {t.client.inspirationUploading}
                            </>
                          ) : (
                            <>
                              <ImagePlus className="w-3.5 h-3.5" />
                              {t.client.inspirationUploadButton}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              )
            )}

            {/* Uploaded Inspirations Grid */}
            {(shoot.inspirations ?? []).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {(shoot.inspirations ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl overflow-hidden bg-white border border-[#E6DFD6] flex flex-col"
                  >
                    <div className="relative">
                      <PoseVisual
                        imageUrl={item.imageUrl}
                        title={item.note || "Inspiration"}
                        onClick={() =>
                          setLightboxPose({
                            title: item.uploaderName,
                            subtitle: item.note,
                            imageUrl: item.imageUrl,
                          })
                        }
                      />
                      {shoot.allowClientUploads && (
                        <button
                          type="button"
                          onClick={() => handleRemoveInspiration(item.id)}
                          title={t.client.inspirationRemove}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 hover:bg-[#F8EAE4] text-[#B65F43] border border-[#E6DFD6]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {item.note && (
                      <p className="p-3 text-xs text-[#575049] leading-relaxed">{item.note}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Sticky Bottom Review Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#E6DFD6] bg-white/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 text-[#4D6B59] font-medium">
              <Heart className="w-3.5 h-3.5 fill-[#4D6B59]/20" />
              {loveCount}
            </span>
            <span className="inline-flex items-center gap-1 text-[#A6752B] font-medium">
              <HelpCircle className="w-3.5 h-3.5" />
              {maybeCount}
            </span>
            <span className="inline-flex items-center gap-1 text-[#B65F43] font-medium">
              <XCircle className="w-3.5 h-3.5" />
              {passCount}
            </span>
            <span className="text-[#8A7F75] hidden sm:inline">
              · {reviewedCount}/{allPoses.length} {t.client.reviewed}
            </span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmitReview}
            className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2.5 text-xs sm:text-sm font-medium hover:bg-[#332E2A] disabled:opacity-60 transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.client.submitting}
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                {justSubmitted ? t.client.updateReview : t.client.submitReview}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxPose && (
        <div
          onClick={() => setLightboxPose(null)}
          className="fixed inset-0 z-50 bg-[#1C1917]/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
          >
            <PoseVisual
              imageUrl={lightboxPose.imageUrl}
              svgSketch={lightboxPose.svgSketch}
              title={lightboxPose.title}
            />
            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl text-[#1C1917]">{lightboxPose.title}</h3>
                {lightboxPose.subtitle && (
                  <p className="text-xs text-[#575049] mt-1 leading-relaxed">
                    {lightboxPose.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPose(null)}
                aria-label={t.client.lightboxClose}
                className="p-2 rounded-full hover:bg-[#F3EEE8] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
