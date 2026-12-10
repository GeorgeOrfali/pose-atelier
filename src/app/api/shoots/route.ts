import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import type { Language } from "@/lib/types";

export async function GET() {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const repo = getRepository();
  const shoots = await repo.listShoots();
  return NextResponse.json({ shoots });
}

export async function POST(request: Request) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      title?: string;
      clientName?: string;
      shootDate?: string | null;
      location?: string;
      welcomeMessage?: string;
      language?: Language;
      pinCode?: string | null;
      allowClientUploads?: boolean;
      firstLookTitle?: string;
    };

    if (!body.title?.trim() || !body.clientName?.trim()) {
      return NextResponse.json(
        { error: "Shoot title and client name are required" },
        { status: 400 }
      );
    }

    const pin = body.pinCode?.replace(/\D/g, "").slice(0, 4) || null;
    if (pin && pin.length !== 4) {
      return NextResponse.json({ error: "PIN must be 4 digits" }, { status: 400 });
    }

    const repo = getRepository();
    const shoot = await repo.createShoot({
      title: body.title.trim(),
      clientName: body.clientName.trim(),
      shootDate: body.shootDate || null,
      location: body.location?.trim() || "",
      welcomeMessage: body.welcomeMessage?.trim() || undefined,
      language: body.language === "sv" ? "sv" : "en",
      pinCode: pin,
      allowClientUploads: body.allowClientUploads !== false,
      initialLooks: body.firstLookTitle?.trim()
        ? [{ title: body.firstLookTitle.trim(), description: "" }]
        : undefined,
    });

    return NextResponse.json({ shoot }, { status: 201 });
  } catch (err) {
    console.error("Create shoot error:", err);
    return NextResponse.json({ error: "Failed to create shoot" }, { status: 500 });
  }
}
