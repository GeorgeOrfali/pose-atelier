import { NextResponse } from "next/server";
import { isClientPinVerified } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import type { PoseVote } from "@/lib/types";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const body = (await request.json()) as { poseId?: string; vote?: PoseVote };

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

  const vote: PoseVote =
    body.vote === "love" || body.vote === "maybe" || body.vote === "pass" ? body.vote : null;

  const updated = await repo.updateShootPose(body.poseId, { clientVote: vote });
  if (!updated) {
    return NextResponse.json({ error: "Failed to save vote" }, { status: 500 });
  }

  return NextResponse.json({ poseId: updated.id, clientVote: updated.clientVote });
}
