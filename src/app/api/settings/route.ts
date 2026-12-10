import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository, getRuntimeStatus } from "@/lib/storage";
import type { Language } from "@/lib/types";

export async function GET() {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const repo = getRepository();
  const settings = await repo.getSettings();
  const runtime = getRuntimeStatus();

  return NextResponse.json({
    settings: {
      ...settings,
      dashboardPassword: "", // Never echo password back to browser
    },
    runtime,
  });
}

export async function PATCH(request: Request) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      studioName?: string;
      tagline?: string;
      logoUrl?: string | null;
      whatsappPhone?: string;
      defaultLanguage?: Language;
      dashboardPassword?: string;
    };

    const patch: Record<string, unknown> = {};
    if (body.studioName !== undefined) patch.studioName = body.studioName.trim() || "Atelier Nord";
    if (body.tagline !== undefined) patch.tagline = body.tagline.trim();
    if (body.logoUrl !== undefined) patch.logoUrl = body.logoUrl;
    if (body.whatsappPhone !== undefined) patch.whatsappPhone = body.whatsappPhone.trim();
    if (body.defaultLanguage === "en" || body.defaultLanguage === "sv") {
      patch.defaultLanguage = body.defaultLanguage;
    }
    if (body.dashboardPassword && body.dashboardPassword.trim().length >= 4) {
      patch.dashboardPassword = body.dashboardPassword.trim();
    }

    const repo = getRepository();
    const updated = await repo.updateSettings(patch);
    return NextResponse.json({
      settings: {
        ...updated,
        dashboardPassword: "",
      },
      runtime: getRuntimeStatus(),
    });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
