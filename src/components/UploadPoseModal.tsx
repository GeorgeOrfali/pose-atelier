"use client";

import { useRef, useState } from "react";
import { Upload, X, Loader2, Check } from "lucide-react";
import { getDictionary, POSE_TAG_PRESETS } from "@/lib/i18n";
import { compressImageFile } from "@/lib/image-compress";
import type { Language } from "@/lib/types";

interface UploadPoseModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  showSaveToLibraryToggle?: boolean;
  onConfirm: (payload: {
    title: string;
    clientCue: string;
    photographerNote: string;
    imageUrl: string;
    tags: string[];
    saveToLibrary: boolean;
  }) => Promise<void>;
}

export function UploadPoseModal({
  open,
  onClose,
  language,
  showSaveToLibraryToggle = true,
  onConfirm,
}: UploadPoseModalProps) {
  const t = getDictionary(language);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState("");
  const [clientCue, setClientCue] = useState("");
  const [photographerNote, setPhotographerNote] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["Portrait"]);
  const [saveToLibrary, setSaveToLibrary] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const originalKb = Math.round(file.size / 1024);
      const compressed = await compressImageFile(file, 1600, 0.82);
      const compressedKb = Math.round(compressed.size / 1024);
      setCompressionInfo(
        compressedKb < originalKb
          ? `Optimized ${originalKb}KB → ${compressedKb}KB`
          : `${compressedKb}KB`
      );

      setPreviewUrl(URL.createObjectURL(compressed));
      if (!title) {
        const cleanName = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        setTitle(cleanName);
      }

      const formData = new FormData();
      formData.append("file", compressed);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = (await res.json()) as { url: string };
      setUploadedUrl(data.url);
    } catch {
      setError("Could not upload image. Please try another photo.");
    } finally {
      setUploading(false);
    }
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadedUrl || !title.trim()) {
      setError("Please upload an image and enter a pose title.");
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm({
        title: title.trim(),
        clientCue: clientCue.trim(),
        photographerNote: photographerNote.trim(),
        imageUrl: uploadedUrl,
        tags: selectedTags,
        saveToLibrary,
      });
      // Reset state
      setPreviewUrl(null);
      setUploadedUrl(null);
      setCompressionInfo(null);
      setTitle("");
      setClientCue("");
      setPhotographerNote("");
      setSelectedTags(["Portrait"]);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.builder.uploadPose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-3 sm:p-6"
    >
      <div className="bg-[#FBF9F6] border border-[#E6DFD6] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6DFD6] bg-white flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
            {t.builder.uploadPose}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#6E655E] hover:bg-[#F3EEE8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Dropzone */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileSelect(e.dataTransfer.files?.[0]);
              }}
              className="cursor-pointer rounded-xl border-2 border-dashed border-[#D6CDC2] bg-white hover:border-[#1C1917] transition-colors p-5 flex flex-col items-center justify-center gap-3 text-center"
            >
              {previewUrl ? (
                <div className="flex flex-col items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="h-44 w-36 object-cover rounded-lg border border-[#E6DFD6]"
                  />
                  <div className="flex items-center gap-2 text-xs text-[#4D6B59]">
                    {uploading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Ready {compressionInfo ? `· ${compressionInfo}` : ""}
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-11 h-11 rounded-full bg-[#F3EEE8] text-[#6E655E] flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#1C1917]">
                      Drop a reference photo here, or click to browse
                    </p>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      Auto-compressed to lightweight WebP to keep storage 100% free
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
              Pose Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Soft Window Lean"
              className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
              {t.builder.clientCueLabel}
            </label>
            <textarea
              rows={2}
              value={clientCue}
              onChange={(e) => setClientCue(e.target.value)}
              placeholder="Gentle cue your client will see (e.g., Rest chin lightly over shoulder, soft smile)"
              className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1.5">
              {t.builder.photographerNoteLabel}
            </label>
            <textarea
              rows={2}
              value={photographerNote}
              onChange={(e) => setPhotographerNote(e.target.value)}
              placeholder="85mm f/2.0, feathered key light 45° left..."
              className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-2">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {POSE_TAG_PRESETS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 rounded-full text-xs transition-colors border ${
                      active
                        ? "bg-[#1C1917] text-white border-[#1C1917]"
                        : "bg-white text-[#575049] border-[#DDD5CA] hover:border-[#1C1917]"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {showSaveToLibraryToggle && (
            <label className="inline-flex items-center gap-2 text-xs text-[#443E38] cursor-pointer">
              <input
                type="checkbox"
                checked={saveToLibrary}
                onChange={(e) => setSaveToLibrary(e.target.checked)}
                className="rounded border-[#CFC6BA] accent-[#1C1917]"
              />
              {t.builder.saveToLibrary}
            </label>
          )}

          {error && <p className="text-xs text-[#B65F43]">{error}</p>}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E6DFD6]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm text-[#6E655E] hover:bg-[#F3EEE8]"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={!uploadedUrl || uploading || submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] text-white px-5 py-2 text-sm font-medium hover:bg-[#332E2A] disabled:opacity-50"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {t.common.add}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
