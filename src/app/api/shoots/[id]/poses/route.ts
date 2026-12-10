import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import { persistImageUrlIfNeeded } from "@/lib/storage/persist-image";
import { sanitizeSvg } from "@/lib/svg-sketches";
import type { PoseSource } from "@/lib/types";

interface IncomingPose {
  lookId: string;
  libraryPoseId?: string | null;
  title: string;
  clientCue?: string;
  photographerNote?: string;
  imageUrl?: string | null;
  svgSketch?: string | null;
  tags?: string[];
  source?: PoseSource;
  saveToLibrary?: boolean;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id: shootId } = await context.params;

  try {
    const body = (await request.json()) as IncomingPose | { poses: IncomingPose[] };
    const items = "poses" in body && Array.isArray(body.poses) ? body.poses : [body as IncomingPose];

    if (items.length === 0) {
      return NextResponse.json({ error: "No poses provided" }, { status: 400 });
    }

    const repo = getRepository();
    const createdPoses = [];

    for (const item of items) {
      if (!item.lookId || !item.title?.trim()) continue;
      const cleanSvg = sanitizeSvg(item.svgSketch);
      const tags = Array.isArray(item.tags)
        ? item.tags.map((t) => t.trim()).filter(Boolean)
        : [];
      let libraryPoseId = item.libraryPoseId ?? null;

      const persistedUrl = await persistImageUrlIfNeeded(item.imageUrl, item.title);

      if (item.saveToLibrary && !libraryPoseId) {
        const libSource: Exclude<PoseSource, "library"> =
          item.source === "ai_photo" || item.source === "ai_sketch" ? item.source : "upload";
        const savedLib = await repo.createLibraryPose({
          title: item.title.trim(),
          clientCue: item.clientCue?.trim() || "",
          photographerNote: item.photographerNote?.trim() || "",
          imageUrl: persistedUrl,
          svgSketch: cleanSvg,
          tags,
          source: libSource,
        });
        libraryPoseId = savedLib.id;
      }

      const created = await repo.addPoseToLook({
        shootId,
        lookId: item.lookId,
        libraryPoseId,
        title: item.title.trim(),
        clientCue: item.clientCue?.trim() || "",
        photographerNote: item.photographerNote?.trim() || "",
        imageUrl: persistedUrl,
        svgSketch: cleanSvg,
        tags,
        source: item.source ?? "upload",
      });
      createdPoses.push(created);
    }

    return NextResponse.json({ poses: createdPoses }, { status: 201 });
  } catch (err) {
    console.error("Add shoot pose error:", err);
    return NextResponse.json({ error: "Failed to add pose" }, { status: 500 });
  }
}
