"use client";

import { useMemo, useState } from "react";
import { Search, Upload, Sparkles, Trash2, EyeOff, Pencil, X, Check, Loader2 } from "lucide-react";
import { getDictionary, POSE_TAG_PRESETS } from "@/lib/i18n";
import type { GeneratedPoseSuggestion, Language, LibraryPose, RuntimeStatus } from "@/lib/types";
import { StudioShell } from "./StudioShell";
import { PoseVisual } from "./PoseVisual";
import { UploadPoseModal } from "./UploadPoseModal";
import { AiPoseModal } from "./AiPoseModal";

interface LibraryClientProps {
  initialPoses: LibraryPose[];
  studioName: string;
  logoUrl: string | null;
  defaultLanguage: Language;
  runtime: RuntimeStatus;
}

export function LibraryClient({
  initialPoses,
  studioName,
  logoUrl,
  defaultLanguage,
  runtime,
}: LibraryClientProps) {
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [poses, setPoses] = useState<LibraryPose[]>(initialPoses);
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [editingPose, setEditingPose] = useState<LibraryPose | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCue, setEditCue] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editTags, setEditTags] = useState<string[]>([]);

  const t = getDictionary(language);

  const filtered = useMemo(() => {
    return poses.filter((p) => {
      if (activeTag && !p.tags.includes(activeTag)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return `${p.title} ${p.clientCue} ${p.photographerNote} ${p.tags.join(" ")}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [poses, activeTag, query]);

  async function handleUploadPose(payload: {
    title: string;
    clientCue: string;
    photographerNote: string;
    imageUrl: string;
    tags: string[];
  }) {
    const res = await fetch("/api/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, source: "upload" }),
    });
    if (res.ok) {
      const data = (await res.json()) as { pose: LibraryPose };
      setPoses((prev) => [data.pose, ...prev]);
    }
  }

  async function handleAiConfirm(suggestions: GeneratedPoseSuggestion[]) {
    const created: LibraryPose[] = [];
    for (const s of suggestions) {
      const res = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: s.title,
          clientCue: s.clientCue,
          photographerNote: s.photographerNote,
          imageUrl: s.imageUrl,
          svgSketch: s.svgSketch,
          tags: s.tags,
          source: s.source,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { pose: LibraryPose };
        created.push(data.pose);
      }
    }
    if (created.length > 0) {
      setPoses((prev) => [...created, ...prev]);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this pose from your reusable library?")) return;
    const res = await fetch(`/api/library/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPoses((prev) => prev.filter((p) => p.id !== id));
    }
  }

  async function handleLoadStarterPack() {
    setSeeding(true);
    try {
      const res = await fetch("/api/library/seed", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { poses?: LibraryPose[] };
        if (data.poses && data.poses.length > 0) {
          setPoses((prev) => [...data.poses!, ...prev]);
        }
      }
    } finally {
      setSeeding(false);
    }
  }

  function startEdit(pose: LibraryPose) {
    setEditingPose(pose);
    setEditTitle(pose.title);
    setEditCue(pose.clientCue);
    setEditNote(pose.photographerNote);
    setEditTags(pose.tags);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPose) return;
    const res = await fetch(`/api/library/${editingPose.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        clientCue: editCue,
        photographerNote: editNote,
        tags: editTags,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { pose: LibraryPose };
      setPoses((prev) => prev.map((p) => (p.id === data.pose.id ? data.pose : p)));
      setEditingPose(null);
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="font-serif text-4xl font-medium text-[#1C1917]">{t.library.heading}</h1>
          <p className="text-sm text-[#6E655E] mt-1">{t.library.subheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {poses.length < 8 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleLoadStarterPack}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5CA] bg-white text-[#443E38] hover:border-[#1C1917] px-3.5 py-2 text-xs font-medium transition-colors"
            >
              {seeding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#A6752B]" />
              )}
              {language === "sv" ? "Ladda 8 startposeringar" : "Load 8 Starter Poses"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setAiOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1C1917] bg-white text-[#1C1917] hover:bg-[#F3EEE8] px-4 py-2 text-sm font-medium transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#B65F43]" />
            {t.library.generateAi}
          </button>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] text-white hover:bg-[#332E2A] px-4 py-2 text-sm font-medium transition-colors"
          >
            <Upload className="w-4 h-4" />
            {t.library.addPose}
          </button>
        </div>
      </div>

      {/* Search & Tag Filters */}
      <div className="space-y-3 mb-7">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8A7F75] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            className="w-full rounded-full border border-[#DDD5CA] bg-white pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveTag(null)}
            className={`px-3 py-1 rounded-full text-xs whitespace-nowrap border ${
              !activeTag
                ? "bg-[#1C1917] text-white border-[#1C1917]"
                : "bg-white text-[#575049] border-[#E6DFD6] hover:border-[#B8ACA0]"
            }`}
          >
            {t.common.all} ({poses.length})
          </button>
          {POSE_TAG_PRESETS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap border ${
                activeTag === tag
                  ? "bg-[#1C1917] text-white border-[#1C1917]"
                  : "bg-white text-[#575049] border-[#E6DFD6] hover:border-[#B8ACA0]"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CFC3] bg-white/70 p-12 text-center space-y-3">
          <h2 className="font-serif text-2xl text-[#1C1917]">{t.library.emptyTitle}</h2>
          <p className="text-sm text-[#6E655E]">{t.library.emptyDesc}</p>
          {poses.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleLoadStarterPack}
              className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-60 mt-2"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#E8C4A0]" />
              )}
              {language === "sv"
                ? "Ladda 8 färdiga poseringsillustrationer"
                : "Load 8 Faceless Editorial Starter Poses"}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pose) => (
            <div key={pose.id} className="editorial-card rounded-2xl overflow-hidden flex flex-col">
              <div className="relative group">
                <PoseVisual
                  imageUrl={pose.imageUrl}
                  svgSketch={pose.svgSketch}
                  title={pose.title}
                />
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-95">
                  <button
                    type="button"
                    onClick={() => startEdit(pose)}
                    title={t.common.edit}
                    className="p-2 rounded-full bg-white/90 hover:bg-white text-[#443E38] border border-[#E6DFD6] shadow-xs"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pose.id)}
                    title={t.common.delete}
                    className="p-2 rounded-full bg-white/90 hover:bg-[#F8EAE4] text-[#B65F43] border border-[#E6DFD6] shadow-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#1C1917]">{pose.title}</h3>
                  {pose.clientCue && (
                    <p className="text-xs text-[#443E38] leading-relaxed mt-1.5">
                      {pose.clientCue}
                    </p>
                  )}
                </div>
                {pose.photographerNote && (
                  <div className="pt-2.5 border-t border-[#F0EAE2] flex items-start gap-1.5 text-[11px] text-[#78716C]">
                    <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A6752B]" />
                    <span>{pose.photographerNote}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <UploadPoseModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        language={language}
        showSaveToLibraryToggle={false}
        onConfirm={handleUploadPose}
      />

      <AiPoseModal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        language={language}
        showSaveToLibraryToggle={false}
        onConfirm={handleAiConfirm}
      />

      {/* Edit Library Pose Modal */}
      {editingPose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-4">
          <div className="bg-[#FBF9F6] border border-[#E6DFD6] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6DFD6] bg-white flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">{t.common.edit}</h2>
              <button
                type="button"
                onClick={() => setEditingPose(null)}
                className="p-2 rounded-full text-[#6E655E] hover:bg-[#F3EEE8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.builder.clientCueLabel}
                </label>
                <textarea
                  rows={3}
                  value={editCue}
                  onChange={(e) => setEditCue(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.builder.photographerNoteLabel}
                </label>
                <textarea
                  rows={2}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {POSE_TAG_PRESETS.map((tag) => {
                    const active = editTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setEditTags((prev) =>
                            prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-xs border ${
                          active
                            ? "bg-[#1C1917] text-white border-[#1C1917]"
                            : "bg-white text-[#575049] border-[#DDD5CA]"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6DFD6]">
                <button
                  type="button"
                  onClick={() => setEditingPose(null)}
                  className="px-4 py-2 rounded-full text-sm text-[#6E655E] hover:bg-[#F3EEE8]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] text-white px-5 py-2 text-sm font-medium"
                >
                  <Check className="w-4 h-4" />
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StudioShell>
  );
}
