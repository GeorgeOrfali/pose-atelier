"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X, Check, Loader2 } from "lucide-react";
import { getDictionary, POSE_TAG_PRESETS } from "@/lib/i18n";
import type { Language, LibraryPose } from "@/lib/types";
import { PoseVisual } from "./PoseVisual";

interface LibraryPickerModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  onConfirm: (poses: LibraryPose[]) => Promise<void>;
}

export function LibraryPickerModal({
  open,
  onClose,
  language,
  onConfirm,
}: LibraryPickerModalProps) {
  const t = getDictionary(language);
  const [poses, setPoses] = useState<LibraryPose[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch("/api/library")
      .then((r) => r.json())
      .then((data: { poses?: LibraryPose[] }) => setPoses(data.poses ?? []))
      .finally(() => setLoading(false));
  }, [open]);

  const filtered = useMemo(() => {
    return poses.filter((p) => {
      if (activeTag && !p.tags.includes(activeTag)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${p.title} ${p.clientCue} ${p.photographerNote} ${p.tags.join(" ")}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [poses, activeTag, query]);

  if (!open) return null;

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleConfirm() {
    const chosen = poses.filter((p) => selectedIds.has(p.id));
    if (chosen.length === 0) return;
    setSaving(true);
    try {
      await onConfirm(chosen);
      setSelectedIds(new Set());
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.library.heading}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-3 sm:p-6"
    >
      <div className="bg-[#FBF9F6] border border-[#E6DFD6] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6DFD6] bg-white flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
            {t.library.heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#6E655E] hover:bg-[#F3EEE8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3.5 border-b border-[#EFE9E1] bg-white/70 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8A7F75] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              className="w-full rounded-full border border-[#DDD5CA] bg-white pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap border ${
                !activeTag
                  ? "bg-[#1C1917] text-white border-[#1C1917]"
                  : "bg-white text-[#575049] border-[#DDD5CA]"
              }`}
            >
              {t.common.all}
            </button>
            {POSE_TAG_PRESETS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`px-3 py-1 rounded-full text-xs whitespace-nowrap border ${
                  activeTag === tag
                    ? "bg-[#1C1917] text-white border-[#1C1917]"
                    : "bg-white text-[#575049] border-[#DDD5CA]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="py-16 flex justify-center text-[#78716C]">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-14 text-center text-sm text-[#78716C]">
              {t.library.emptyDesc}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filtered.map((pose) => {
                const selected = selectedIds.has(pose.id);
                return (
                  <div
                    key={pose.id}
                    onClick={() => toggle(pose.id)}
                    className={`cursor-pointer rounded-xl overflow-hidden bg-white border-2 transition-all ${
                      selected
                        ? "border-[#1C1917] shadow-md"
                        : "border-[#E6DFD6] hover:border-[#B8ACA0]"
                    }`}
                  >
                    <div className="relative">
                      <PoseVisual
                        imageUrl={pose.imageUrl}
                        svgSketch={pose.svgSketch}
                        title={pose.title}
                      />
                      <span
                        className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center border ${
                          selected
                            ? "bg-[#1C1917] text-white border-[#1C1917]"
                            : "bg-white/90 text-transparent border-[#CFC6BA]"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="font-serif text-base font-medium text-[#1C1917] line-clamp-1">
                        {pose.title}
                      </p>
                      <p className="text-[11px] text-[#6E655E] line-clamp-2 mt-0.5">
                        {pose.clientCue}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E6DFD6] bg-white flex items-center justify-between">
          <span className="text-xs text-[#6E655E]">
            {selectedIds.size} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm text-[#6E655E] hover:bg-[#F3EEE8]"
            >
              {t.common.cancel}
            </button>
            <button
              type="button"
              disabled={selectedIds.size === 0 || saving}
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-50"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {t.common.add} ({selectedIds.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
