import { redirect } from "next/navigation";
import { isPhotographerAuthenticated } from "@/lib/auth";
import { getRepository, getRuntimeStatus } from "@/lib/storage";
import { LibraryClient } from "@/components/LibraryClient";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  if (!(await isPhotographerAuthenticated())) {
    redirect("/login");
  }
  const repo = getRepository();
  const [settings, poses] = await Promise.all([repo.getSettings(), repo.listLibraryPoses()]);
  const runtime = getRuntimeStatus();

  return (
    <LibraryClient
      initialPoses={poses}
      studioName={settings.studioName}
      logoUrl={settings.logoUrl}
      defaultLanguage={settings.defaultLanguage}
      runtime={runtime}
    />
  );
}
