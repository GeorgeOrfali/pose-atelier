import { notFound } from "next/navigation";
import { isClientPinVerified } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import type { PublicShoot } from "@/lib/types";
import { ClientPortal } from "@/components/ClientPortal";

export const dynamic = "force-dynamic";

export default async function ShareShootPage(props: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await props.params;
  const repo = getRepository();
  const [shoot, settings] = await Promise.all([
    repo.getShootByShareToken(token),
    repo.getSettings(),
  ]);

  if (!shoot) {
    notFound();
  }

  const verified = await isClientPinVerified(shoot.id, shoot.pinCode);

  if (!verified) {
    return (
      <ClientPortal
        token={token}
        requiresPin={true}
        pinGateMeta={{
          title: shoot.title,
          clientName: shoot.clientName,
          language: shoot.language,
          studio: {
            studioName: settings.studioName,
            tagline: settings.tagline,
            logoUrl: settings.logoUrl,
          },
        }}
        initialShoot={null}
      />
    );
  }

  const publicShoot: PublicShoot = {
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

  return (
    <ClientPortal
      token={token}
      requiresPin={false}
      pinGateMeta={null}
      initialShoot={publicShoot}
    />
  );
}
