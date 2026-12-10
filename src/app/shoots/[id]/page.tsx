import { notFound, redirect } from "next/navigation";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository, getRuntimeStatus } from "@/lib/storage";
import { ShootBuilderClient } from "@/components/ShootBuilderClient";

export const dynamic = "force-dynamic";

export default async function ShootDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isPhotographerAuthenticated())) {
    redirect("/login");
  }
  const { id } = await props.params;
  const repo = getRepository();
  const [shoot, settings] = await Promise.all([
    repo.getShootById(id),
    repo.getSettings(),
  ]);

  if (!shoot) {
    notFound();
  }

  return (
    <ShootBuilderClient
      initialShoot={shoot}
      studioName={settings.studioName}
      logoUrl={settings.logoUrl}
      defaultLanguage={settings.defaultLanguage}
      runtime={getRuntimeStatus()}
    />
  );
}
