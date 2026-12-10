import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import type { PoseVote } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ poseId: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { poseId } = await context.params;
  const body = (await request.json()) as {
    lookId?: string;
    title?: string;
    clientCue?: string;
    photographerNote?: string;
    tags?: string[];
    orderIndex?: number;
    clientVote?: PoseVote;
    shotCompleted?: boolean;
  };

  const repo = getRepository();
  const pose = await repo.updateShootPose(poseId, {
    lookId: body.lookId,
    title: body.title?.trim(),
    clientCue: body.clientCue?.trim(),
    photographerNote: body.photographerNote?.trim(),
    tags: Array.isArray(body.tags) ? body.tags.map((t) => t.trim()).filter(Boolean) : undefined,
    orderIndex: body.orderIndex,
    clientVote: body.clientVote,
    shotCompleted: body.shotCompleted,
  });

  if (!pose) {
    return NextResponse.json({ error: "Pose not found" }, { status: 404 });
  }
  return NextResponse.json({ pose });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ poseId: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { poseId } = await context.params;
  const repo = getRepository();
  const ok = await repo.deleteShootPose(poseId);
  if (!ok) {
    return NextResponse.json({ error: "Pose not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
