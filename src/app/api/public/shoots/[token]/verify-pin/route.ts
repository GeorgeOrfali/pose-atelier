import { NextResponse } from "next/server";
import { setClientPinCookie } from "@/lib/auth";
import { getRepository } from "@/lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const body = (await request.json()) as { pin?: string };
  const pin = (body.pin ?? "").trim();

  const repo = getRepository();
  const shoot = await repo.getShootByShareToken(token);
  if (!shoot) {
    return NextResponse.json({ error: "Shoot board not found" }, { status: 404 });
  }

  if (!shoot.pinCode) {
    return NextResponse.json({ ok: true });
  }

  if (pin !== shoot.pinCode.trim()) {
    return NextResponse.json({ error: "Incorrect PIN" }, { status: 401 });
  }

  await setClientPinCookie(shoot.id, shoot.pinCode.trim());
  return NextResponse.json({ ok: true });
}
