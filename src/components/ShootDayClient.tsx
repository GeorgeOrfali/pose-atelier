"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Heart,
  HelpCircle,
  EyeOff,
  MessageSquare,
  Camera,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type { Language, Shoot, ShootPose } from "@/lib/types";
import { PoseVisual } from "./PoseVisual";

interface ShootDayClientProps {
  initialShoot: Shoot;
  defaultLanguage: Language;
}

type FilterMode = "recommended" | "love" | "all";

export function ShootDayClient({ initialShoot, defaultLanguage }: ShootDayClientProps) {
  const [shoot, setShoot] = useState<Shoot>(initialShoot);
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [filter, setFilter] = useState<FilterMode>("recommended");

  const t = getDictionary(language);

  function matchesFilter(pose: ShootPose): boolean {
    if (filter === "love") return pose.clientVote === "love";
    if (filter === "recommended") {
      return pose.clientVote === "love" || pose.clientVote === "maybe";
    }
    return true;
  }

  const visiblePoses = shoot.looks.flatMap((l) => l.poses).filter(matchesFilter);
  const completedCount = visiblePoses.filter((p) => p.shotCompleted).length;
  const pct =
    visiblePoses.length > 0 ? Math.round((completedCount / visiblePoses.length) * 100) : 0;

  async function toggleShot(pose: ShootPose) {
    const nextVal = !pose.shotCompleted;
    // Optimistic update
    setShoot((prev) => ({
      ...prev,
      looks: prev.looks.map((l) => ({
        ...l,
        poses: l.poses.map((p) =>
          p.id === pose.id ? { ...p, shotCompleted: nextVal } : p
        ),
      })),
    }));

    await fetch(`/api/poses/${pose.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shotCompleted: nextVal }),
    });
  }

  return (
    <div className="min-h-screen bg-[#FBF9F6] pb-16">
      {/* Mobile-first Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E6DFD6]">
        <div className="max-w-3xl mx-auto px-4 py-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={`/shoots/${shoot.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655E] hover:text-[#1C1917]"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.common.backToShoot}
            </Link>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1917] text-white text-xs font-medium">
                <Camera className="w-3.5 h-3.5" />
                {completedCount}/{visiblePoses.length} {t.shootDay.shotProgress}
              </span>

              <div className="inline-flex items-center rounded-full border border-[#E6DFD6] bg-[#FBF9F6] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`px-2 py-0.5 rounded-full ${
                    language === "en" ? "bg-[#1C1917] text-white" : "text-[#6E655E]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("sv")}
                  className={`px-2 py-0.5 rounded-full ${
                    language === "sv" ? "bg-[#1C1917] text-white" : "text-[#6E655E]"
                  }`}
                >
                  SV
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="font-serif text-2xl font-medium text-[#1C1917] leading-tight">
                {shoot.title}
              </h1>
              <p className="text-xs text-[#6E655E]">
                {shoot.clientName}
                {shoot.location ? ` · ${shoot.location}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  ["recommended", t.shootDay.filterRecommended],
                  ["love", t.shootDay.filterLoveOnly],
                  ["all", t.shootDay.filterAll],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                    filter === key
                      ? "bg-[#1C1917] text-white border-[#1C1917] font-medium"
                      : "bg-white text-[#575049] border-[#DDD5CA]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 w-full rounded-full bg-[#EAE3DA] overflow-hidden">
            <div
              style={{ width: `${pct}%` }}
              className="h-full bg-[#4D6B59] transition-all duration-300"
            />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-8">
        {visiblePoses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CFC3] bg-white p-10 text-center space-y-2">
            <h2 className="font-serif text-2xl text-[#1C1917]">{t.shootDay.emptyTitle}</h2>
            <p className="text-xs text-[#6E655E]">{t.shootDay.emptyDesc}</p>
          </div>
        ) : (
          shoot.looks.map((look, idx) => {
            const lookPoses = look.poses.filter(matchesFilter);
            if (lookPoses.length === 0) return null;

            return (
              <section key={look.id} className="space-y-3">
                <div className="flex items-baseline justify-between border-b border-[#E6DFD6] pb-2">
                  <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                    <span className="text-xs font-sans uppercase tracking-widest text-[#9E948B] mr-2">
                      0{idx + 1}
                    </span>
                    {look.title}
                  </h2>
                  <span className="text-xs text-[#6E655E]">
                    {lookPoses.filter((p) => p.shotCompleted).length}/{lookPoses.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {lookPoses.map((pose) => (
                    <div
                      key={pose.id}
                      className={`rounded-2xl border bg-white p-4 transition-all flex flex-col sm:flex-row gap-4 ${
                        pose.shotCompleted
                          ? "border-[#CFE0D4] bg-[#F7FAF8] opacity-75"
                          : "border-[#E6DFD6]"
                      }`}
                    >
                      {/* Thumbnail */}
                      <div className="w-full sm:w-32 shrink-0 rounded-xl overflow-hidden">
                        <PoseVisual
                          imageUrl={pose.imageUrl}
                          svgSketch={pose.svgSketch}
                          title={pose.title}
                          aspectClass="aspect-[4/4] sm:aspect-[4/5]"
                        />
                      </div>

                      {/* Details & Big Tap Target */}
                      <div className="flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3
                                className={`font-serif text-2xl font-medium leading-snug ${
                                  pose.shotCompleted
                                    ? "line-through text-[#6E655E]"
                                    : "text-[#1C1917]"
                                }`}
                              >
                                {pose.title}
                              </h3>
                            </div>
                            {pose.clientVote === "love" && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EAF1EC] text-[#355240] shrink-0">
                                <Heart className="w-3 h-3 fill-[#4D6B59]" />
                                {t.votes.love}
                              </span>
                            )}
                            {pose.clientVote === "maybe" && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F9F2E4] text-[#8B6120] shrink-0">
                                <HelpCircle className="w-3 h-3" />
                                {t.votes.maybe}
                              </span>
                            )}
                          </div>

                          {pose.clientCue && (
                            <div className="space-y-0.5">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A7F75]">
                                {t.shootDay.clientCueHeading}
                              </p>
                              <p className="text-sm text-[#1C1917] leading-relaxed">
                                &ldquo;{pose.clientCue}&rdquo;
                              </p>
                            </div>
                          )}

                          {pose.photographerNote && (
                            <div className="rounded-xl bg-[#F9F4EA] border border-[#EFE4CE] px-3 py-2 text-xs text-[#7D5B26] flex items-start gap-2">
                              <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-semibold mr-1">
                                  {t.shootDay.techNoteHeading}:
                                </span>
                                {pose.photographerNote}
                              </div>
                            </div>
                          )}

                          {pose.comments.length > 0 && (
                            <div className="space-y-1 pt-1">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A7F75] inline-flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {t.shootDay.clientNotesHeading}
                              </p>
                              {pose.comments.map((c) => (
                                <p key={c.id} className="text-xs text-[#575049]">
                                  <span className="font-medium text-[#1C1917]">
                                    {c.authorName}:
                                  </span>{" "}
                                  {c.body}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleShot(pose)}
                          className={`w-full sm:w-auto self-start inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
                            pose.shotCompleted
                              ? "bg-[#4D6B59] text-white"
                              : "bg-[#1C1917] text-white hover:bg-[#332E2A]"
                          }`}
                        >
                          <Check className="w-4 h-4" />
                          {pose.shotCompleted ? t.shootDay.markedShot : t.shootDay.markShot}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </main>
    </div>
  );
}
