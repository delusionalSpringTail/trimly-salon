import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_META, normalizeRole } from "../../_components/nav-config";

export default async function StaffDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login?callbackUrl=/dashboard/staff");

  const role = normalizeRole((session.user as { role?: string }).role);
  if (role !== "staff") redirect(ROLE_META[role].basePath);

  return <>{children}</>;
}
