import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ lookId: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { lookId } = await context.params;
  const body = (await request.json()) as {
    title?: string;
    description?: string;
    orderIndex?: number;
  };
  const repo = getRepository();
  const look = await repo.updateLook(lookId, {
    title: body.title?.trim(),
    description: body.description?.trim(),
    orderIndex: body.orderIndex,
  });
  if (!look) {
    return NextResponse.json({ error: "Look not found" }, { status: 404 });
  }
  return NextResponse.json({ look });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ lookId: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { lookId } = await context.params;
  const repo = getRepository();
  const ok = await repo.deleteLook(lookId);
  if (!ok) {
    return NextResponse.json({ error: "Look not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
