import { NextResponse } from "next/server";
import {
  isPhotographerAuthenticated,
  setPhotographerSession,
  verifyStudioPassword,
} from "@/lib/auth";
import { getRepository, getRuntimeStatus } from "@/lib/storage";

export async function GET() {
  const authenticated = await isPhotographerAuthenticated();
  const runtime = getRuntimeStatus();

  try {
    const repo = getRepository();
    const settings = await repo.getSettings();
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
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Database connection failed";
    console.error("GET /api/auth/login settings error:", err);
    return NextResponse.json({
      authenticated,
      runtime,
      configError: msg,
      studio: {
        studioName: "Atelier Nord",
        tagline: "Editorial Portrait & Storyboard Studio",
        logoUrl: null,
        defaultLanguage: "en",
      },
    });
  }
}

export async function POST(request: Request) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: string };
    password = body.password ?? "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const ok = await verifyStudioPassword(password);
    if (!ok) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }
    await setPhotographerSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Server error during sign-in";
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: `Connection error: ${msg}` },
      { status: 500 }
    );
  }
}
