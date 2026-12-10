"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Check,
  ExternalLink,
  ClipboardCheck,
  Plus,
  Upload,
  FolderHeart,
  Sparkles,
  Heart,
  HelpCircle,
  XCircle,
  MessageSquare,
  EyeOff,
  Trash2,
  Pencil,
  Send,
  Lock,
  Calendar,
  MapPin,
  X,
  SlidersHorizontal,
  ImagePlus,
  BookmarkPlus,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type {
  ClientInspiration,
  GeneratedPoseSuggestion,
  Language,
  LibraryPose,
  PoseComment,
  PoseVote,
  RuntimeStatus,
  Shoot,
  ShootLook,
  ShootPose,
  ShootStatus,
} from "@/lib/types";
import { StudioShell } from "./StudioShell";
import { PoseVisual } from "./PoseVisual";
import { UploadPoseModal } from "./UploadPoseModal";
import { LibraryPickerModal } from "./LibraryPickerModal";
import { AiPoseModal } from "./AiPoseModal";

interface ShootBuilderClientProps {
  initialShoot: Shoot;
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

export function ShootBuilderClient({
  initialShoot,
  studioName,
  logoUrl,
  defaultLanguage,
  runtime,
}: ShootBuilderClientProps) {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [shoot, setShoot] = useState<Shoot>(initialShoot);
  const [copiedLink, setCopiedLink] = useState(false);

  // Active modals
  const [activeLookId, setActiveLookId] = useState<string | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  // Add Look inline form
  const [addingLook, setAddingLook] = useState(false);
  const [newLookTitle, setNewLookTitle] = useState("");
  const [newLookDesc, setNewLookDesc] = useState("");

  // Edit Shoot Details modal
  const [editShootOpen, setEditShootOpen] = useState(false);
  const [editShootTitle, setEditShootTitle] = useState(shoot.title);
  const [editClientName, setEditClientName] = useState(shoot.clientName);
  const [editDate, setEditDate] = useState(shoot.shootDate ?? "");
  const [editLocation, setEditLocation] = useState(shoot.location);
  const [editWelcome, setEditWelcome] = useState(shoot.welcomeMessage);
  const [editPortalLang, setEditPortalLang] = useState<Language>(shoot.language);
  const [editPin, setEditPin] = useState(shoot.pinCode ?? "");
  const [editAllowUploads, setEditAllowUploads] = useState<boolean>(
    shoot.allowClientUploads ?? true
  );
  const [togglingUploads, setTogglingUploads] = useState(false);
  const [savedInspIds, setSavedInspIds] = useState<Set<string>>(new Set());
  const [promotingInspId, setPromotingInspId] = useState<string | null>(null);
  const [promoteLookId, setPromoteLookId] = useState<string>(shoot.looks[0]?.id ?? "");

  // Edit Pose modal
  const [editingPose, setEditingPose] = useState<ShootPose | null>(null);
  const [editPoseTitle, setEditPoseTitle] = useState("");
  const [editPoseCue, setEditPoseCue] = useState("");
  const [editPoseNote, setEditPoseNote] = useState("");

  // Comment state per pose
  const [openCommentsPoseId, setOpenCommentsPoseId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // Lightbox
  const [lightboxPose, setLightboxPose] = useState<{
    title: string;
    subtitle?: string;
    imageUrl?: string | null;
    svgSketch?: string | null;
  } | null>(null);

  const t = getDictionary(language);

  const allPoses = shoot.looks.flatMap((l) => l.poses);
  const loveCount = allPoses.filter((p) => p.clientVote === "love").length;
  const maybeCount = allPoses.filter((p) => p.clientVote === "maybe").length;
  const passCount = allPoses.filter((p) => p.clientVote === "pass").length;
  const reviewedCount = loveCount + maybeCount + passCount;
  const totalComments = allPoses.reduce((sum, p) => sum + p.comments.length, 0);

  async function refreshShoot() {
    const res = await fetch(`/api/shoots/${shoot.id}`);
    if (res.ok) {
      const data = (await res.json()) as { shoot: Shoot };
      setShoot(data.shoot);
    }
  }

  function handleCopyLink() {
    const url = `${window.location.origin}/share/${shoot.shareToken}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  }

  async function handleAddLook(e: React.FormEvent) {
    e.preventDefault();
    if (!newLookTitle.trim()) return;
    const res = await fetch(`/api/shoots/${shoot.id}/looks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newLookTitle.trim(), description: newLookDesc.trim() }),
    });
    if (res.ok) {
      const data = (await res.json()) as { look: ShootLook };
      setShoot((prev) => ({ ...prev, looks: [...prev.looks, data.look] }));
      setNewLookTitle("");
      setNewLookDesc("");
      setAddingLook(false);
    }
  }

  async function handleDeleteLook(lookId: string) {
    if (!confirm(t.builder.deleteLookConfirm)) return;
    const res = await fetch(`/api/looks/${lookId}`, { method: "DELETE" });
    if (res.ok) {
      setShoot((prev) => ({
        ...prev,
        looks: prev.looks.filter((l) => l.id !== lookId),
      }));
    }
  }

  async function handleUploadPose(payload: {
    title: string;
    clientCue: string;
    photographerNote: string;
    imageUrl: string;
    tags: string[];
    saveToLibrary: boolean;
  }) {
    if (!activeLookId) return;
    const res = await fetch(`/api/shoots/${shoot.id}/poses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lookId: activeLookId,
        ...payload,
        source: "upload",
      }),
    });
    if (res.ok) {
      await refreshShoot();
    }
  }

  async function handleLibraryAdd(selected: LibraryPose[]) {
    if (!activeLookId) return;
    const res = await fetch(`/api/shoots/${shoot.id}/poses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        poses: selected.map((p) => ({
          lookId: activeLookId,
          libraryPoseId: p.id,
          title: p.title,
          clientCue: p.clientCue,
          photographerNote: p.photographerNote,
          imageUrl: p.imageUrl,
          svgSketch: p.svgSketch,
          tags: p.tags,
          source: "library",
        })),
      }),
    });
    if (res.ok) {
      await refreshShoot();
    }
  }

  async function handleAiAdd(
    suggestions: GeneratedPoseSuggestion[],
    saveToLibrary: boolean
  ) {
    if (!activeLookId) return;
    const res = await fetch(`/api/shoots/${shoot.id}/poses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        poses: suggestions.map((s) => ({
          lookId: activeLookId,
          title: s.title,
          clientCue: s.clientCue,
          photographerNote: s.photographerNote,
          imageUrl: s.imageUrl,
          svgSketch: s.svgSketch,
          tags: s.tags,
          source: s.source,
          saveToLibrary,
        })),
      }),
    });
    if (res.ok) {
      await refreshShoot();
    }
  }

  async function handleDeletePose(poseId: string) {
    const res = await fetch(`/api/poses/${poseId}`, { method: "DELETE" });
    if (res.ok) {
      setShoot((prev) => ({
        ...prev,
        looks: prev.looks.map((l) => ({
          ...l,
          poses: l.poses.filter((p) => p.id !== poseId),
        })),
      }));
    }
  }

  function openEditPose(pose: ShootPose) {
    setEditingPose(pose);
    setEditPoseTitle(pose.title);
    setEditPoseCue(pose.clientCue);
    setEditPoseNote(pose.photographerNote);
  }

  async function handleSavePoseEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPose) return;
    const res = await fetch(`/api/poses/${editingPose.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editPoseTitle,
        clientCue: editPoseCue,
        photographerNote: editPoseNote,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { pose: ShootPose };
      setShoot((prev) => ({
        ...prev,
        looks: prev.looks.map((l) => ({
          ...l,
          poses: l.poses.map((p) => (p.id === data.pose.id ? data.pose : p)),
        })),
      }));
      setEditingPose(null);
    }
  }

  async function handleSendComment(poseId: string) {
    const body = (commentDrafts[poseId] ?? "").trim();
    if (!body) return;
    const res = await fetch(`/api/poses/${poseId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (res.ok) {
      const data = (await res.json()) as { comment: PoseComment };
      setShoot((prev) => ({
        ...prev,
        looks: prev.looks.map((l) => ({
          ...l,
          poses: l.poses.map((p) =>
            p.id === poseId ? { ...p, comments: [...p.comments, data.comment] } : p
          ),
        })),
      }));
      setCommentDrafts((prev) => ({ ...prev, [poseId]: "" }));
    }
  }

  async function handleSaveShootDetails(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/shoots/${shoot.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editShootTitle,
        clientName: editClientName,
        shootDate: editDate || null,
        location: editLocation,
        welcomeMessage: editWelcome,
        language: editPortalLang,
        pinCode: editPin.trim() || null,
        allowClientUploads: editAllowUploads,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { shoot: Shoot };
      setShoot(data.shoot);
      setEditShootOpen(false);
    }
  }

  async function handleToggleClientUploads() {
    setTogglingUploads(true);
    const nextVal = !shoot.allowClientUploads;
    try {
      const res = await fetch(`/api/shoots/${shoot.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowClientUploads: nextVal }),
      });
      if (res.ok) {
        const data = (await res.json()) as { shoot: Shoot };
        setShoot(data.shoot);
        setEditAllowUploads(data.shoot.allowClientUploads);
      }
    } finally {
      setTogglingUploads(false);
    }
  }

  async function handleDeleteInspiration(inspirationId: string) {
    const res = await fetch(`/api/inspirations/${inspirationId}`, { method: "DELETE" });
    if (res.ok) {
      setShoot((prev) => ({
        ...prev,
        inspirations: (prev.inspirations ?? []).filter((i) => i.id !== inspirationId),
      }));
    }
  }

  async function handleSaveInspirationToLibrary(item: ClientInspiration) {
    const res = await fetch("/api/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: item.note
          ? item.note.slice(0, 48)
          : `${shoot.clientName} Inspiration`,
        clientCue: item.note || "",
        photographerNote: `Uploaded by ${item.uploaderName} for ${shoot.title}`,
        imageUrl: item.imageUrl,
        tags: ["Client Ref"],
        source: "upload",
      }),
    });
    if (res.ok) {
      setSavedInspIds((prev) => new Set(prev).add(item.id));
    }
  }

  async function handlePromoteInspirationToLook(item: ClientInspiration, targetLookId: string) {
    if (!targetLookId) return;
    const res = await fetch(`/api/shoots/${shoot.id}/poses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lookId: targetLookId,
        title: item.note
          ? item.note.slice(0, 48)
          : `${shoot.clientName} Reference`,
        clientCue: item.note || "",
        photographerNote: `Client inspiration uploaded by ${item.uploaderName}`,
        imageUrl: item.imageUrl,
        tags: ["Client Ref"],
        source: "upload",
      }),
    });
    if (res.ok) {
      setPromotingInspId(null);
      await refreshShoot();
    }
  }

  async function handleDeleteShoot() {
    if (!confirm(t.builder.deleteShootConfirm)) return;
    const res = await fetch(`/api/shoots/${shoot.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/");
    }
  }

  function renderVoteBadge(vote: PoseVote) {
    if (vote === "love") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EAF1EC] text-[#355240] border border-[#CFE0D4]">
          <Heart className="w-3 h-3 fill-[#4D6B59]" />
          {t.votes.love}
        </span>
      );
    }
    if (vote === "maybe") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F9F2E4] text-[#8B6120] border border-[#EAE0C8]">
          <HelpCircle className="w-3 h-3" />
          {t.votes.maybe}
        </span>
      );
    }
    if (vote === "pass") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F8EAE4] text-[#9E4A30] border border-[#ECCFC4]">
          <XCircle className="w-3 h-3" />
          {t.votes.pass}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-white/90 text-[#78716C] border border-[#E6DFD6]">
        {t.votes.unreviewed}
      </span>
    );
  }

  return (
    <StudioShell
      studioName={studioName}
      logoUrl={logoUrl}
      language={language}
      onLanguageChange={setLanguage}
      runtime={runtime}
    >
      {/* Top breadcrumb + Shoot Header */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655E] hover:text-[#1C1917]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.common.backToDashboard}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditShootOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DDD5CA] bg-white text-xs font-medium text-[#443E38] hover:border-[#1C1917]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {t.builder.editShootDetails}
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DDD5CA] bg-white text-xs font-medium text-[#1C1917] hover:border-[#1C1917]"
            >
              {copiedLink ? (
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
              href={`/share/${shoot.shareToken}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DDD5CA] bg-white text-xs font-medium text-[#1C1917] hover:border-[#1C1917]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {t.common.previewClient}
            </Link>

            <Link
              href={`/shoots/${shoot.id}/shoot-day`}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1C1917] text-white text-xs font-medium hover:bg-[#332E2A]"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              {t.common.shootDayMode}
            </Link>
          </div>
        </div>

        {/* Shoot Metadata & Review Summary Banner */}
        <div className="bg-white border border-[#E6DFD6] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${STATUS_STYLES[shoot.status]}`}
              >
                {t.status[shoot.status]}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase bg-[#F3EEE8] text-[#575049]">
                Portal: {shoot.language}
              </span>
              {shoot.pinCode && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#F3EEE8] text-[#443E38]">
                  <Lock className="w-3 h-3" />
                  PIN {shoot.pinCode}
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
              {shoot.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E655E]">
              <span className="font-medium text-[#1C1917]">{shoot.clientName}</span>
              {shoot.shootDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#9E948B]" />
                  {shoot.shootDate}
                </span>
              )}
              {shoot.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#9E948B]" />
                  {shoot.location}
                </span>
              )}
            </div>
          </div>

          {/* Review Summary Card */}
          <div className="bg-[#FBF9F6] border border-[#EAE3DA] rounded-xl p-4 min-w-[260px] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#1C1917]">{t.builder.reviewSummary}</span>
              <span className="text-[#6E655E]">
                {reviewedCount}/{allPoses.length} {t.builder.reviewedProgress}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E8E1D7] overflow-hidden flex">
              {allPoses.length > 0 && (
                <>
                  <div
                    style={{ width: `${(loveCount / allPoses.length) * 100}%` }}
                    className="bg-[#4D6B59] h-full"
                  />
                  <div
                    style={{ width: `${(maybeCount / allPoses.length) * 100}%` }}
                    className="bg-[#C49A45] h-full"
                  />
                  <div
                    style={{ width: `${(passCount / allPoses.length) * 100}%` }}
                    className="bg-[#C47157] h-full"
                  />
                </>
              )}
            </div>
            <div className="flex items-center justify-between text-xs pt-0.5">
              <span className="inline-flex items-center gap-1 text-[#4D6B59] font-medium">
                <Heart className="w-3.5 h-3.5 fill-[#4D6B59]/20" /> {loveCount} {t.votes.love}
              </span>
              <span className="inline-flex items-center gap-1 text-[#A6752B] font-medium">
                <HelpCircle className="w-3.5 h-3.5" /> {maybeCount} {t.votes.maybe}
              </span>
              <span className="inline-flex items-center gap-1 text-[#B65F43] font-medium">
                <XCircle className="w-3.5 h-3.5" /> {passCount} {t.votes.pass}
              </span>
              <span className="inline-flex items-center gap-1 text-[#6E655E]">
                <MessageSquare className="w-3.5 h-3.5" /> {totalComments}
              </span>
            </div>
          </div>
        </div>

        {/* Looks / Scenes List */}
        <div className="space-y-8">
          {shoot.looks.map((look, lookIdx) => (
            <section
              key={look.id}
              className="bg-white border border-[#E6DFD6] rounded-2xl overflow-hidden"
            >
              {/* Look Header */}
              <div className="px-6 py-4 bg-[#FAF7F2] border-b border-[#ECE5DC] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-widest text-[#9E948B]">
                      0{lookIdx + 1}
                    </span>
                    <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                      {look.title}
                    </h2>
                  </div>
                  {look.description && (
                    <p className="text-xs text-[#6E655E] mt-0.5">{look.description}</p>
                  )}
                </div>

                {/* Add Poses Toolbar */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLookId(look.id);
                      setAiModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1917] text-white text-xs font-medium hover:bg-[#332E2A]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#E8C4A0]" />
                    {t.builder.aiStudio}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveLookId(look.id);
                      setLibraryModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DDD5CA] bg-white text-xs font-medium text-[#1C1917] hover:border-[#1C1917]"
                  >
                    <FolderHeart className="w-3.5 h-3.5" />
                    {t.builder.fromLibrary}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveLookId(look.id);
                      setUploadModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DDD5CA] bg-white text-xs font-medium text-[#1C1917] hover:border-[#1C1917]"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {t.builder.uploadPose}
                  </button>

                  {shoot.looks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteLook(look.id)}
                      title={t.common.delete}
                      className="p-1.5 rounded-full text-[#9E948B] hover:text-[#B65F43] hover:bg-[#F8EAE4]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Poses Grid */}
              <div className="p-6">
                {look.poses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#DDD5CA] bg-[#FBF9F6] p-8 text-center text-sm text-[#78716C]">
                    {t.builder.emptyLook}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {look.poses.map((pose) => {
                      const commentsExpanded =
                        openCommentsPoseId === pose.id || pose.comments.length > 0;
                      return (
                        <article
                          key={pose.id}
                          className="rounded-xl border border-[#E8E1D8] bg-[#FDFCFA] overflow-hidden flex flex-col"
                        >
                          <div className="relative">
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
                            <div className="absolute top-2.5 left-2.5">
                              {renderVoteBadge(pose.clientVote)}
                            </div>
                            <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditPose(pose)}
                                className="p-1.5 rounded-full bg-white/90 hover:bg-white text-[#443E38] border border-[#E6DFD6]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePose(pose.id)}
                                className="p-1.5 rounded-full bg-white/90 hover:bg-[#F8EAE4] text-[#B65F43] border border-[#E6DFD6]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-2">
                              <h3 className="font-serif text-xl font-medium text-[#1C1917] leading-snug">
                                {pose.title}
                              </h3>
                              {pose.clientCue && (
                                <p className="text-xs text-[#443E38] leading-relaxed">
                                  {pose.clientCue}
                                </p>
                              )}
                              {pose.photographerNote && (
                                <div className="rounded-lg bg-[#F9F4EA] border border-[#EFE4CE] px-3 py-2 flex items-start gap-1.5 text-[11px] text-[#7D5B26]">
                                  <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-semibold uppercase tracking-wider text-[10px] mr-1">
                                      {t.builder.privateBadge}:
                                    </span>
                                    {pose.photographerNote}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Comments thread */}
                            <div className="pt-2.5 border-t border-[#EFE9E1] space-y-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenCommentsPoseId(
                                    openCommentsPoseId === pose.id ? null : pose.id
                                  )
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655E] hover:text-[#1C1917]"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                {t.builder.commentsTitle} ({pose.comments.length})
                              </button>

                              {commentsExpanded && (
                                <div className="space-y-2 pt-1">
                                  {pose.comments.map((c) => (
                                    <div
                                      key={c.id}
                                      className={`rounded-lg px-2.5 py-2 text-xs ${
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

                                  <div className="flex items-center gap-1.5 pt-1">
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
                                          handleSendComment(pose.id);
                                        }
                                      }}
                                      placeholder={t.builder.commentPlaceholder}
                                      className="flex-1 rounded-full border border-[#DDD5CA] bg-white px-3 py-1.5 text-xs focus:outline-none focus:border-[#1C1917]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleSendComment(pose.id)}
                                      className="p-1.5 rounded-full bg-[#1C1917] text-white hover:bg-[#332E2A]"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          ))}

          {/* Add New Look / Scene */}
          {addingLook ? (
            <form
              onSubmit={handleAddLook}
              className="bg-white border border-[#1C1917] rounded-2xl p-6 space-y-4"
            >
              <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                {t.builder.addLook}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  autoFocus
                  value={newLookTitle}
                  onChange={(e) => setNewLookTitle(e.target.value)}
                  placeholder={t.builder.lookTitlePlaceholder}
                  className="rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                />
                <input
                  type="text"
                  value={newLookDesc}
                  onChange={(e) => setNewLookDesc(e.target.value)}
                  placeholder={t.builder.lookDescPlaceholder}
                  className="rounded-lg border border-[#DDD5CA] bg-[#FBF9F6] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1917]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddingLook(false)}
                  className="px-4 py-2 rounded-full text-xs text-[#6E655E] hover:bg-[#F3EEE8]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#1C1917] text-white text-xs font-medium"
                >
                  {t.common.add}
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingLook(true)}
              className="w-full py-4 rounded-2xl border-2 border-dashed border-[#D8CFC3] hover:border-[#1C1917] bg-white/50 text-sm font-medium text-[#575049] hover:text-[#1C1917] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {t.builder.addLook}
            </button>
          )}

          {/* Client Inspiration Uploads Review Panel + Per-Shoot Toggle */}
          <section className="bg-white border border-[#E6DFD6] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#FAF7F2] border-b border-[#ECE5DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#F8EAE4] text-[#B65F43] flex items-center justify-center shrink-0">
                  <ImagePlus className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#1C1917] leading-tight">
                    {t.builder.clientInspirationsTitle}
                    <span className="ml-2 text-xs font-sans text-[#78716C]">
                      ({(shoot.inspirations ?? []).length}/8)
                    </span>
                  </h2>
                </div>
              </div>

              <button
                type="button"
                disabled={togglingUploads}
                onClick={handleToggleClientUploads}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors self-start sm:self-auto ${
                  shoot.allowClientUploads
                    ? "bg-[#EAF1EC] text-[#355240] border-[#CFE0D4]"
                    : "bg-[#F3EEE8] text-[#6E655E] border-[#DDD5CA]"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    shoot.allowClientUploads ? "bg-[#4D6B59]" : "bg-[#9E948B]"
                  }`}
                />
                {shoot.allowClientUploads
                  ? t.builder.clientUploadsOn
                  : t.builder.clientUploadsOff}
              </button>
            </div>

            <div className="p-6">
              {(shoot.inspirations ?? []).length === 0 ? (
                <p className="text-sm text-[#78716C] text-center py-4">
                  {shoot.allowClientUploads
                    ? t.builder.clientInspirationsEmpty
                    : t.builder.clientInspirationsDisabled}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {(shoot.inspirations ?? []).map((item) => {
                    const isSaved = savedInspIds.has(item.id);
                    const isPromoting = promotingInspId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#E8E1D8] bg-[#FDFCFA] overflow-hidden flex flex-col"
                      >
                        <div className="relative">
                          <PoseVisual
                            imageUrl={item.imageUrl}
                            title={item.note || item.uploaderName}
                            onClick={() =>
                              setLightboxPose({
                                title: item.uploaderName,
                                subtitle: item.note,
                                imageUrl: item.imageUrl,
                              })
                            }
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteInspiration(item.id)}
                            title={t.common.delete}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 hover:bg-[#F8EAE4] text-[#B65F43] border border-[#E6DFD6]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-[#8A7F75]">
                              {item.uploaderName}
                            </p>
                            {item.note && (
                              <p className="text-xs text-[#443E38] leading-relaxed mt-1">
                                {item.note}
                              </p>
                            )}
                          </div>

                          {isPromoting ? (
                            <div className="space-y-1.5 pt-2 border-t border-[#EFE9E1]">
                              <select
                                value={promoteLookId || shoot.looks[0]?.id || ""}
                                onChange={(e) => setPromoteLookId(e.target.value)}
                                className="w-full rounded-lg border border-[#DDD5CA] bg-white px-2 py-1 text-xs"
                              >
                                {shoot.looks.map((l) => (
                                  <option key={l.id} value={l.id}>
                                    {l.title}
                                  </option>
                                ))}
                              </select>
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePromoteInspirationToLook(
                                      item,
                                      promoteLookId || shoot.looks[0]?.id || ""
                                    )
                                  }
                                  className="flex-1 rounded-full bg-[#1C1917] text-white py-1 text-[11px] font-medium"
                                >
                                  {t.common.add}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPromotingInspId(null)}
                                  className="px-2.5 rounded-full text-[11px] text-[#6E655E] hover:bg-[#F3EEE8]"
                                >
                                  {t.common.cancel}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 pt-2 border-t border-[#EFE9E1]">
                              <button
                                type="button"
                                onClick={() => {
                                  setPromoteLookId(shoot.looks[0]?.id ?? "");
                                  setPromotingInspId(item.id);
                                }}
                                className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-[#1C1917] text-white py-1.5 px-2 text-[11px] font-medium hover:bg-[#332E2A]"
                              >
                                <Plus className="w-3 h-3" />
                                {t.builder.addToLookAction}
                              </button>
                              <button
                                type="button"
                                disabled={isSaved}
                                onClick={() => handleSaveInspirationToLibrary(item)}
                                title={t.builder.saveToLibAction}
                                className="inline-flex items-center justify-center gap-1 rounded-full border border-[#DDD5CA] bg-white py-1.5 px-2.5 text-[11px] text-[#443E38] hover:border-[#1C1917] disabled:opacity-60"
                              >
                                {isSaved ? (
                                  <>
                                    <Check className="w-3 h-3 text-[#4D6B59]" />
                                    {t.builder.savedToLibBadge}
                                  </>
                                ) : (
                                  <BookmarkPlus className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Modals */}
      <UploadPoseModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        language={language}
        onConfirm={handleUploadPose}
      />

      <LibraryPickerModal
        open={libraryModalOpen}
        onClose={() => setLibraryModalOpen(false)}
        language={language}
        onConfirm={handleLibraryAdd}
      />

      <AiPoseModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        language={language}
        defaultTargetLanguage={shoot.language}
        onConfirm={handleAiAdd}
      />

      {/* Edit Pose Modal */}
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
            <form onSubmit={handleSavePoseEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={editPoseTitle}
                  onChange={(e) => setEditPoseTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.builder.clientCueLabel}
                </label>
                <textarea
                  rows={3}
                  value={editPoseCue}
                  onChange={(e) => setEditPoseCue(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.builder.photographerNoteLabel}
                </label>
                <textarea
                  rows={2}
                  value={editPoseNote}
                  onChange={(e) => setEditPoseNote(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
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
                  className="px-5 py-2 rounded-full bg-[#1C1917] text-white text-sm font-medium"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Shoot Details Modal */}
      {editShootOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-4">
          <div className="bg-[#FBF9F6] border border-[#E6DFD6] rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-[#E6DFD6] bg-white flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                {t.builder.editShootDetails}
              </h2>
              <button
                type="button"
                onClick={() => setEditShootOpen(false)}
                className="p-2 rounded-full text-[#6E655E] hover:bg-[#F3EEE8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveShootDetails} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.dashboard.shootTitle}
                </label>
                <input
                  type="text"
                  required
                  value={editShootTitle}
                  onChange={(e) => setEditShootTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                    {t.dashboard.clientName}
                  </label>
                  <input
                    type="text"
                    required
                    value={editClientName}
                    onChange={(e) => setEditClientName(e.target.value)}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                    {t.dashboard.shootDate}
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.dashboard.location}
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                    {t.dashboard.portalLanguage}
                  </label>
                  <select
                    value={editPortalLang}
                    onChange={(e) => setEditPortalLang(e.target.value as Language)}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                  >
                    <option value="en">English</option>
                    <option value="sv">Svenska</option>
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
                    value={editPin}
                    onChange={(e) => setEditPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder={t.dashboard.pinPlaceholder}
                    className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm tracking-widest"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6E655E] mb-1">
                  {t.dashboard.welcomeLabel}
                </label>
                <textarea
                  rows={3}
                  value={editWelcome}
                  onChange={(e) => setEditWelcome(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5CA] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2.5 rounded-xl border border-[#E6DFD6] bg-white px-3.5 py-2.5 text-xs text-[#443E38] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editAllowUploads}
                  onChange={(e) => setEditAllowUploads(e.target.checked)}
                  className="rounded border-[#CFC6BA] accent-[#1C1917]"
                />
                <span>{t.dashboard.allowClientUploadsLabel}</span>
              </label>
              <div className="flex items-center justify-between pt-3 border-t border-[#E6DFD6]">
                <button
                  type="button"
                  onClick={handleDeleteShoot}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B65F43] hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t.common.delete}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditShootOpen(false)}
                    className="px-4 py-2 rounded-full text-sm text-[#6E655E] hover:bg-[#F3EEE8]"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#1C1917] text-white text-sm font-medium"
                  >
                    {t.common.save}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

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
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl text-[#1C1917]">{lightboxPose.title}</h3>
                {lightboxPose.subtitle && (
                  <p className="text-xs text-[#6E655E] mt-1">{lightboxPose.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPose(null)}
                className="p-2 rounded-full hover:bg-[#F3EEE8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </StudioShell>
  );
}
