import { NextResponse } from "next/server";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB raw limit

export async function POST(request: Request) {
  if (!(await isPhotographerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const repo = getRepository();
    const url = await repo.saveUploadedImage(
      buffer,
      file.name || "pose.webp",
      file.type || "image/webp"
    );

    return NextResponse.json({ url });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
