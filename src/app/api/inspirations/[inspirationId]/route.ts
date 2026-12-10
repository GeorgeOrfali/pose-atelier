import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ inspirationId: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { inspirationId } = await context.params;
  const repo = getRepository();
  const ok = await repo.deleteClientInspiration(inspirationId);
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
