import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import type { Language, ShootStatus } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const repo = getRepository();
  const shoot = await repo.getShootById(id);
  if (!shoot) {
    return NextResponse.json({ error: "Shoot not found" }, { status: 404 });
  }
  return NextResponse.json({ shoot });
}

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
    clientName?: string;
    shootDate?: string | null;
    location?: string;
    welcomeMessage?: string;
    language?: Language;
    pinCode?: string | null;
    allowClientUploads?: boolean;
    status?: ShootStatus;
  };

  let pinCode: string | null | undefined = undefined;
  if (body.pinCode !== undefined) {
    const cleaned = (body.pinCode ?? "").replace(/\D/g, "").slice(0, 4);
    if (cleaned.length > 0 && cleaned.length !== 4) {
      return NextResponse.json({ error: "PIN must be 4 digits or empty" }, { status: 400 });
    }
    pinCode = cleaned.length === 4 ? cleaned : null;
  }

  const repo = getRepository();
  const shoot = await repo.updateShoot(id, {
    title: body.title?.trim(),
    clientName: body.clientName?.trim(),
    shootDate: body.shootDate,
    location: body.location?.trim(),
    welcomeMessage: body.welcomeMessage?.trim(),
    language: body.language,
    pinCode,
    allowClientUploads: body.allowClientUploads,
    status: body.status,
  });

  if (!shoot) {
    return NextResponse.json({ error: "Shoot not found" }, { status: 404 });
  }
  return NextResponse.json({ shoot });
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
  const ok = await repo.deleteShoot(id);
  if (!ok) {
    return NextResponse.json({ error: "Shoot not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
