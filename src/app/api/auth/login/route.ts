import { NextResponse } from "next/server";
import {
  isPhotographerAuthenticated,
  setPhotographerSession,
  verifyStudioPassword,
} from "@/lib/auth";
import { getRepository, getRuntimeStatus } from "@/lib/storage";

export async function GET() {
  const authenticated = await isPhotographerAuthenticated();
  const repo = getRepository();
  const settings = await repo.getSettings();
  const runtime = getRuntimeStatus();

  return NextResponse.json({
    authenticated,
    runtime,
    studio: {
      studioName: settings.studioName,
      tagline: settings.tagline,
      logoUrl: settings.logoUrl,
      defaultLanguage: settings.defaultLanguage,
    },
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const password = body.password ?? "";
    const ok = await verifyStudioPassword(password);
    if (!ok) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }
    await setPhotographerSession();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
