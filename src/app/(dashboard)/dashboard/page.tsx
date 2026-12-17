import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_META, normalizeRole } from "../_components/nav-config";

export default async function DashboardIndexPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const rawRole = (session.user as { role?: string }).role;
  const role = normalizeRole(rawRole);

  redirect(ROLE_META[role].basePath);
}
