import { NextResponse } from "next/server";
import { isClientPinVerified } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import type { PublicShoot, Shoot, StudioSettings } from "@/lib/types";

function toPublicShoot(shoot: Shoot, settings: StudioSettings): PublicShoot {
  return {
    id: shoot.id,
    title: shoot.title,
    clientName: shoot.clientName,
    shootDate: shoot.shootDate,
    location: shoot.location,
    welcomeMessage: shoot.welcomeMessage,
    language: shoot.language,
    allowClientUploads: shoot.allowClientUploads,
    status: shoot.status,
    submittedAt: shoot.submittedAt,
    requiresPin: false,
    looks: shoot.looks.map((look) => ({
      id: look.id,
      title: look.title,
      description: look.description,
      orderIndex: look.orderIndex,
      poses: look.poses.map((pose) => ({
        id: pose.id,
        lookId: pose.lookId,
        title: pose.title,
        clientCue: pose.clientCue,
        imageUrl: pose.imageUrl,
        svgSketch: pose.svgSketch,
        tags: pose.tags,
        orderIndex: pose.orderIndex,
        clientVote: pose.clientVote,
        comments: pose.comments,
      })),
    })),
    inspirations: shoot.inspirations ?? [],
    studio: {
      studioName: settings.studioName,
      tagline: settings.tagline,
      logoUrl: settings.logoUrl,
      whatsappPhone: settings.whatsappPhone,
    },
  };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const repo = getRepository();
  const [shoot, settings] = await Promise.all([
    repo.getShootByShareToken(token),
    repo.getSettings(),
  ]);

  if (!shoot) {
    return NextResponse.json({ error: "Shoot board not found" }, { status: 404 });
  }

  const verified = await isClientPinVerified(shoot.id, shoot.pinCode);
  if (!verified) {
    return NextResponse.json({
      requiresPin: true,
      title: shoot.title,
      clientName: shoot.clientName,
      language: shoot.language,
      studio: {
        studioName: settings.studioName,
        tagline: settings.tagline,
        logoUrl: settings.logoUrl,
      },
    });
  }

  return NextResponse.json({
    requiresPin: false,
    shoot: toPublicShoot(shoot, settings),
  });
}
