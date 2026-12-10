import { NextResponse } from "next/server";
import { isClientPinVerified } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const repo = getRepository();
  const shoot = await repo.getShootByShareToken(token);
  if (!shoot) {
    return NextResponse.json({ error: "Shoot not found" }, { status: 404 });
  }

  if (!(await isClientPinVerified(shoot.id, shoot.pinCode))) {
    return NextResponse.json({ error: "PIN required" }, { status: 401 });
  }

  const submitted = await repo.submitClientReview(token);
  if (!submitted) {
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }

  const allPoses = submitted.looks.flatMap((l) => l.poses);
  return NextResponse.json({
    ok: true,
    status: submitted.status,
    submittedAt: submitted.submittedAt,
    summary: {
      total: allPoses.length,
      love: allPoses.filter((p) => p.clientVote === "love").length,
      maybe: allPoses.filter((p) => p.clientVote === "maybe").length,
      pass: allPoses.filter((p) => p.clientVote === "pass").length,
      comments: allPoses.reduce((sum, p) => sum + p.comments.length, 0),
    },
  });
}
