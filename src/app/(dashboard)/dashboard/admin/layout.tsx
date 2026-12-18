import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_META, normalizeRole } from "../../_components/nav-config";

function GuardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 w-full animate-pulse rounded-3xl border border-neutral-200/70 bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-neutral-200/70 bg-white"
          />
        ))}
      </div>
    </div>
  );
}

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login?callbackUrl=/dashboard/admin");

  const role = normalizeRole((session.user as { role?: string }).role);
  if (role !== "admin") redirect(ROLE_META[role].basePath);

  return <>{children}</>;
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<GuardSkeleton />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
