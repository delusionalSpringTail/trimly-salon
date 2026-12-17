import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import DashboardShell from "../_components/dashboard-shell";
import { normalizeRole } from "../_components/nav-config";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const rawRole = (session.user as { role?: string }).role;
  const role = normalizeRole(rawRole);

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Trimly User",
        email: session.user.email || "",
        image: session.user.image ?? null,
        role,
      }}
    >
      {children}
    </DashboardShell>
  );
}
