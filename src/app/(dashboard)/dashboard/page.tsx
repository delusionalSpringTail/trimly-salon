import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { ROLE_META, normalizeRole } from "../_components/nav-config";

function RedirectSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-28 w-full animate-pulse rounded-3xl border border-neutral-200/70 bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-neutral-200/70 bg-white"
          />
        ))}
      </div>
    </div>
  );
}

async function DashboardRedirect() {
  const session = await getServerSession();

  if (!session?.user) {
    return redirect("/login?callbackUrl=/dashboard");
  }

  const role = normalizeRole(session.user.role);

  return redirect(ROLE_META[role].basePath);
}

export default function DashboardIndexPage() {
  return (
    <Suspense fallback={<RedirectSkeleton />}>
      <DashboardRedirect />
    </Suspense>
  );
}
