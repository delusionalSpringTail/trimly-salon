import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_META, normalizeRole } from "../../_components/nav-config";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login?callbackUrl=/dashboard/admin");

  const role = normalizeRole((session.user as { role?: string }).role);
  if (role !== "admin") redirect(ROLE_META[role].basePath);

  return <>{children}</>;
}
