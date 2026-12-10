import type { RuntimeStatus } from "@/lib/types";
import { LocalRepository } from "./local";
import { SupabaseRepository } from "./supabase";
import type { DataRepository } from "./types";

let cachedRepo: DataRepository | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function getRepository(): DataRepository {
  if (!cachedRepo) {
    cachedRepo = isSupabaseConfigured() ? new SupabaseRepository() : new LocalRepository();
  }
  return cachedRepo;
}

export function getRuntimeStatus(): RuntimeStatus {
  const hasCloudflare = Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID?.trim() && process.env.CLOUDFLARE_API_TOKEN?.trim()
  );
  return {
    storageMode: isSupabaseConfigured() ? "supabase" : "local",
    aiMode: process.env.GEMINI_API_KEY?.trim() ? "gemini" : "local_preview",
    photoAiMode: hasCloudflare
      ? "cloudflare"
      : process.env.HUGGINGFACE_API_KEY?.trim()
        ? "huggingface"
        : "bundled",
    hasEnvPassword: Boolean(process.env.STUDIO_PASSWORD?.trim()),
  };
}

export type { DataRepository } from "./types";
