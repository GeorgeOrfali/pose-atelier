import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await request.json()) as { title?: string; description?: string };
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "Look title is required" }, { status: 400 });
  }
  const repo = getRepository();
  const look = await repo.createLook(id, body.title.trim(), body.description?.trim() || "");
  return NextResponse.json({ look }, { status: 201 });
}
