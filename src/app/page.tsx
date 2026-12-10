import { redirect } from "next/navigation";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository, getRuntimeStatus } from "@/lib/storage";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!(await isPhotographerAuthenticated())) {
    redirect("/login");
  }

  const repo = getRepository();
  const [settings, shoots] = await Promise.all([repo.getSettings(), repo.listShoots()]);
  const runtime = getRuntimeStatus();

  return (
    <DashboardClient
      initialShoots={shoots}
      studioName={settings.studioName}
      logoUrl={settings.logoUrl}
      defaultLanguage={settings.defaultLanguage}
      runtime={runtime}
    />
  );
}
