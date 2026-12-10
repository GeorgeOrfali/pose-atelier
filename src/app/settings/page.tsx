import { redirect } from "next/navigation";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository, getRuntimeStatus } from "@/lib/storage";
import { SettingsClient } from "@/components/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  if (!(await isPhotographerAuthenticated())) {
    redirect("/login");
  }
  const repo = getRepository();
  const settings = await repo.getSettings();
  const runtime = getRuntimeStatus();

  return (
    <SettingsClient
      initialSettings={{ ...settings, dashboardPassword: "" }}
      runtime={runtime}
    />
  );
}
