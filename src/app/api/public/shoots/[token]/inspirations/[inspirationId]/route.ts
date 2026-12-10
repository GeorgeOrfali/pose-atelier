import { NextResponse } from "next/server";
import { isClientPinVerified } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ token: string; inspirationId: string }> }
) {
  const { token, inspirationId } = await context.params;
  const repo = getRepository();
  const shoot = await repo.getShootByShareToken(token);

  if (!shoot) {
    return NextResponse.json({ error: "Shoot board not found" }, { status: 404 });
  }
  if (!(await isClientPinVerified(shoot.id, shoot.pinCode))) {
    return NextResponse.json({ error: "PIN required" }, { status: 401 });
  }
  if (!shoot.allowClientUploads) {
    return NextResponse.json({ error: "Uploads are disabled" }, { status: 403 });
  }

  const belongs = (shoot.inspirations ?? []).some((i) => i.id === inspirationId);
  if (!belongs) {
    return NextResponse.json({ error: "Inspiration not found" }, { status: 404 });
  }

  await repo.deleteClientInspiration(inspirationId);
  return NextResponse.json({ ok: true });
}
