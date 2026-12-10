import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { generateLivePoseImage } from "@/lib/ai/pose-generator";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      prompt?: string;
      style?: "faceless_illustration" | "editorial_photo";
    };

    const prompt = body.prompt?.trim();
    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const style = body.style === "editorial_photo" ? "editorial_photo" : "faceless_illustration";
    const result = await generateLivePoseImage(prompt, style);
    if (!result.dataUrl) {
      return NextResponse.json(
        { error: result.error || "Could not generate image" },
        { status: 503 }
      );
    }

    return NextResponse.json({ imageUrl: result.dataUrl, engine: result.engine });
  } catch (err) {
    console.error("Single pose image regen error:", err);
    return NextResponse.json({ error: "Failed to regenerate image" }, { status: 500 });
  }
}
