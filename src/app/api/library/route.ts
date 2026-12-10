import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import { persistImageUrlIfNeeded } from "@/lib/storage/persist-image";
import { sanitizeSvg } from "@/lib/svg-sketches";
import type { PoseSource } from "@/lib/types";

export async function GET() {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const repo = getRepository();
  const poses = await repo.listLibraryPoses();
  return NextResponse.json({ poses });
}

export async function POST(request: Request) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      title?: string;
      clientCue?: string;
      photographerNote?: string;
      imageUrl?: string | null;
      svgSketch?: string | null;
      tags?: string[];
      source?: Exclude<PoseSource, "library">;
    };

    if (!body.title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const repo = getRepository();
    const persistedUrl = await persistImageUrlIfNeeded(body.imageUrl, body.title);
    const pose = await repo.createLibraryPose({
      title: body.title.trim(),
      clientCue: body.clientCue?.trim() || "",
      photographerNote: body.photographerNote?.trim() || "",
      imageUrl: persistedUrl,
      svgSketch: sanitizeSvg(body.svgSketch),
      tags: Array.isArray(body.tags) ? body.tags.map((t) => t.trim()).filter(Boolean) : [],
      source: body.source ?? "upload",
    });

    return NextResponse.json({ pose }, { status: 201 });
  } catch (err) {
    console.error("Create library pose error:", err);
    return NextResponse.json({ error: "Failed to save library pose" }, { status: 500 });
  }
}
