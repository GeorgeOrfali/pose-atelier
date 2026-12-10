import { getRepository } from "@/lib/storage";

/**
 * Converts temporary AI image URLs (data:image/... from Gemini/HF or remote Pollinations URLs)
 * into permanent stored assets in Supabase Storage (or local /api/uploads/ in Local Preview Mode).
 */
export async function persistImageUrlIfNeeded(
  imageUrl: string | null | undefined,
  slug = "pose"
): Promise<string | null> {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;

  const repo = getRepository();
  const safeSlug = slug.replace(/[^a-z0-9-]+/gi, "-").toLowerCase().slice(0, 32) || "pose";

  // 1. Handle base64 data URIs (e.g. from Gemini native image gen or Hugging Face)
  const dataMatch = trimmed.match(/^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i);
  if (dataMatch) {
    try {
      const mime = dataMatch[1].toLowerCase();
      const buffer = Buffer.from(dataMatch[2], "base64");
      const ext = mime.includes("png") ? ".png" : mime.includes("webp") ? ".webp" : ".jpg";
      return await repo.saveUploadedImage(buffer, `${safeSlug}${ext}`, mime);
    } catch (err) {
      console.error("Failed to persist data URI image:", err);
      return null;
    }
  }

  // 2. Handle temporary external AI URLs (e.g. Pollinations) so clients get instant CDN images
  if (/^https:\/\/image\.pollinations\.ai\//i.test(trimmed)) {
    try {
      const res = await fetch(trimmed, { signal: AbortSignal.timeout(18000) });
      if (res.ok) {
        const contentType = res.headers.get("content-type") || "image/jpeg";
        if (contentType.startsWith("image/")) {
          const buffer = Buffer.from(await res.arrayBuffer());
          const ext = contentType.includes("png")
            ? ".png"
            : contentType.includes("webp")
              ? ".webp"
              : ".jpg";
          return await repo.saveUploadedImage(buffer, `${safeSlug}${ext}`, contentType);
        }
      }
    } catch (err) {
      console.error("Could not cache external AI image, keeping direct URL:", err);
    }
  }

  return trimmed;
}
