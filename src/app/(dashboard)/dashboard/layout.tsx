import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import DashboardShell from "../_components/dashboard-shell";
import { normalizeRole } from "../_components/nav-config";

function DashboardShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-fuchsia-50/40 via-purple-50/20 to-neutral-50">
      <aside className="hidden p-6 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[272px] lg:flex-col lg:border-r lg:border-neutral-200/80 lg:bg-white">
        <div className="h-8 w-28 animate-pulse rounded-lg bg-neutral-200/80" />
        <div className="mt-8 space-y-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-10 w-full animate-pulse rounded-xl bg-neutral-100"
            />
          ))}
        </div>
      </aside>

      <div className="flex flex-1 flex-col lg:pl-[272px]">
        <header className="flex h-16 items-center border-b border-neutral-200/80 bg-white/90 px-6">
          <div className="h-5 w-32 animate-pulse rounded bg-neutral-200/70" />
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-6">
          <div className="h-40 w-full animate-pulse rounded-3xl border border-neutral-200/60 bg-white/80" />
        </main>
      </div>
    </div>
  );
}

async function AuthenticatedDashboard({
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

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
