import { notFound, redirect } from "next/navigation";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository } from "@/lib/storage";
import { ShootDayClient } from "@/components/ShootDayClient";

export const dynamic = "force-dynamic";

export default async function ShootDayPage(props: {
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
    <ShootDayClient
      initialShoot={shoot}
      defaultLanguage={settings.defaultLanguage}
    />
  );
}
