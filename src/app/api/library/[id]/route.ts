import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await request.json()) as {
    title?: string;
    clientCue?: string;
    photographerNote?: string;
    tags?: string[];
  };

  const repo = getRepository();
  const pose = await repo.updateLibraryPose(id, {
    title: body.title?.trim(),
    clientCue: body.clientCue?.trim(),
    photographerNote: body.photographerNote?.trim(),
    tags: Array.isArray(body.tags) ? body.tags.map((t) => t.trim()).filter(Boolean) : undefined,
  });

  if (!pose) {
    return NextResponse.json({ error: "Pose not found" }, { status: 404 });
  }
  return NextResponse.json({ pose });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const repo = getRepository();
  const ok = await repo.deleteLibraryPose(id);
  if (!ok) {
    return NextResponse.json({ error: "Pose not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
