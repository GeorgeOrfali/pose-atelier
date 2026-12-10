import { NextResponse } from "next/server";
import { isClientPinVerified } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

const MAX_CLIENT_INSPIRATIONS = 8;
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB raw limit

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const repo = getRepository();
  const shoot = await repo.getShootByShareToken(token);

  if (!shoot) {
    return NextResponse.json({ error: "Shoot board not found" }, { status: 404 });
  }

  if (!(await isClientPinVerified(shoot.id, shoot.pinCode))) {
    return NextResponse.json({ error: "PIN required" }, { status: 401 });
  }

  if (!shoot.allowClientUploads) {
    return NextResponse.json(
      { error: "Client inspiration uploads are disabled for this shoot" },
      { status: 403 }
    );
  }

  if ((shoot.inspirations ?? []).length >= MAX_CLIENT_INSPIRATIONS) {
    return NextResponse.json(
      { error: `Maximum ${MAX_CLIENT_INSPIRATIONS} inspiration photos allowed` },
      { status: 400 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const note = String(formData.get("note") ?? "").trim().slice(0, 400);
    const uploaderName =
      String(formData.get("uploaderName") ?? "").trim().slice(0, 80) || shoot.clientName;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach an image file" }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "Image is too large (max 8MB)" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const imageUrl = await repo.saveUploadedImage(
      buffer,
      file.name || "inspiration.webp",
      file.type || "image/webp"
    );

    const inspiration = await repo.addClientInspiration(
      shoot.id,
      uploaderName,
      imageUrl,
      note
    );

    return NextResponse.json({ inspiration }, { status: 201 });
  } catch (err) {
    console.error("Client inspiration upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
