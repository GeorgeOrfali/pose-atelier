import { NextResponse } from "next/server";
import { isClientPinVerified } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const body = (await request.json()) as {
    poseId?: string;
    authorName?: string;
    body?: string;
  };

  if (!body.body?.trim()) {
    return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
  }

  const repo = getRepository();
  const shoot = await repo.getShootByShareToken(token);
  if (!shoot) {
    return NextResponse.json({ error: "Shoot not found" }, { status: 404 });
  }

  if (!(await isClientPinVerified(shoot.id, shoot.pinCode))) {
    return NextResponse.json({ error: "PIN required" }, { status: 401 });
  }

  const validPose = shoot.looks.some((l) => l.poses.some((p) => p.id === body.poseId));
  if (!body.poseId || !validPose) {
    return NextResponse.json({ error: "Pose does not belong to this shoot" }, { status: 400 });
  }

  const comment = await repo.addPoseComment(
    body.poseId,
    "client",
    body.authorName?.trim() || shoot.clientName,
    body.body.trim()
  );

  return NextResponse.json({ comment }, { status: 201 });
}
