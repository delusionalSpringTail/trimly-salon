import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getServerSession } from "@/lib/session";
import { ROLE_META, normalizeRole } from "../../_components/nav-config";

function StaffGuardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-28 rounded-3xl border border-neutral-200/70 bg-white" />
      <div className="h-64 rounded-3xl border border-neutral-200/70 bg-white" />
    </div>
  );
}

async function StaffGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getServerSession();
  if (!session?.user) redirect("/login?callbackUrl=/dashboard/staff");

  const role = normalizeRole(session.user.role);
  if (role !== "staff") redirect(ROLE_META[role].basePath);

  return <>{children}</>;
}

export default function StaffDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<StaffGuardSkeleton />}>
      <StaffGuard>{children}</StaffGuard>
    </Suspense>
  );
}
