import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ poseId: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { poseId } = await context.params;
  const body = (await request.json()) as { body?: string };
  if (!body.body?.trim()) {
    return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
  }

  const repo = getRepository();
  const settings = await repo.getSettings();
  const comment = await repo.addPoseComment(
    poseId,
    "photographer",
    settings.studioName || "Studio",
    body.body.trim()
  );

  return NextResponse.json({ comment }, { status: 201 });
}
