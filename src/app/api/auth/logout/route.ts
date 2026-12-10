import { NextResponse } from "next/server";
import { clearPhotographerSession } from "@/lib/auth";

export async function POST() {
  await clearPhotographerSession();
  return NextResponse.json({ ok: true });
}
