import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import { STARTER_LIBRARY_POSES } from "@/lib/starter-poses";

export async function POST() {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const repo = getRepository();
    const existing = await repo.listLibraryPoses();
    const existingTitles = new Set(existing.map((p) => p.title.toLowerCase()));

    const created = [];
    for (const starter of STARTER_LIBRARY_POSES) {
      if (existingTitles.has(starter.title.toLowerCase())) continue;
      const pose = await repo.createLibraryPose(starter);
      created.push(pose);
    }

    return NextResponse.json({ poses: created }, { status: 201 });
  } catch (err) {
    console.error("Seed starter library error:", err);
    return NextResponse.json({ error: "Failed to load starter poses" }, { status: 500 });
  }
}
