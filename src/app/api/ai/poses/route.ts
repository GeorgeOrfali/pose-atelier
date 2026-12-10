import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { generatePoseSuggestions } from "@/lib/ai/pose-generator";
import type { Language } from "@/lib/types";

export const maxDuration = 30;

export async function POST(request: Request) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      shootType?: string;
      subjectCount?: string;
      setting?: string;
      vibe?: string;
      visualStyle?: "sketch" | "editorial_photo";
      language?: Language;
      count?: number;
    };

    const result = await generatePoseSuggestions({
      shootType: body.shootType?.trim() || "Portrait",
      subjectCount: body.subjectCount?.trim() || "1 person",
      setting: body.setting?.trim() || "",
      vibe: body.vibe?.trim() || "",
      visualStyle: body.visualStyle === "editorial_photo" ? "editorial_photo" : "sketch",
      language: body.language === "sv" ? "sv" : "en",
      count: Number(body.count) || 4,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("AI pose generation error:", err);
    return NextResponse.json({ error: "Failed to generate poses" }, { status: 500 });
  }
}
