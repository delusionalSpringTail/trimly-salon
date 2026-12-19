import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AlertCircle } from "lucide-react";
import { getServerSession } from "@/lib/session";
import {
  getAllBookings,
  getPayments,
  getServices,
  getUsers,
  type AppUser,
  type Booking,
  type PaymentRecord,
  type Service,
} from "@/lib/action";
import { getServerToken } from "@/lib/server-token";
import AdminOverview from "../../_components/admin-overview";
import { ROLE_META, normalizeRole } from "../../_components/nav-config";

export const metadata: Metadata = {
  title: "Admin Overview — Trimly",
};

function AdminOverviewSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-32 rounded-3xl border border-neutral-200/70 bg-white" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-30 rounded-2xl border border-neutral-200/70 bg-white"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-2xl border border-neutral-200/70 bg-white"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-64 rounded-3xl border border-neutral-200/70 bg-white" />
        <div className="h-64 rounded-3xl border border-neutral-200/70 bg-white" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="h-72 rounded-3xl border border-neutral-200/70 bg-white" />
        <div className="h-72 rounded-3xl border border-neutral-200/70 bg-white" />
      </div>
    </div>
  );
}

async function AdminOverviewContent() {
  await connection();
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/admin");
  }

  const role = normalizeRole(session.user.role);
  if (role !== "admin") {
    redirect(ROLE_META[role].basePath);
  }

  const tokenPromise = getServerToken();
  const [usersRes, bookingsRes, paymentsRes, servicesRes] =
    await Promise.allSettled([
      tokenPromise.then((token) => getUsers(token)),
      tokenPromise.then((token) => getAllBookings(token)),
      tokenPromise.then((token) => getPayments(token)),
      getServices(),
    ]);

  const failedSources: string[] = [];

  const users: AppUser[] =
    usersRes.status === "fulfilled" && Array.isArray(usersRes.value)
      ? usersRes.value
      : (failedSources.push("Users"), []);

  const bookings: Booking[] =
    bookingsRes.status === "fulfilled" && Array.isArray(bookingsRes.value)
      ? bookingsRes.value
      : (failedSources.push("Bookings"), []);

  const payments: PaymentRecord[] =
    paymentsRes.status === "fulfilled" && Array.isArray(paymentsRes.value)
      ? paymentsRes.value
      : (failedSources.push("Transactions"), []);

  const services: Service[] =
    servicesRes.status === "fulfilled" && Array.isArray(servicesRes.value)
      ? servicesRes.value
      : (failedSources.push("Services"), []);

  if (failedSources.length === 4) {
    const firstError =
      usersRes.status === "rejected" && usersRes.reason instanceof Error
        ? usersRes.reason.message
        : "Could not reach the backend server.";

    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-16 text-center">
        <AlertCircle className="h-7 w-7 text-red-500" />
        <div>
          <h2 className="text-base font-semibold text-neutral-950">
            Unable to load dashboard data
          </h2>
          <p className="mt-1 text-sm text-neutral-600">{firstError}</p>
        </div>
      </div>
    );
  }

  const firstName = session.user.name?.trim().split(/\s+/)[0] || "Admin";

  return (
    <AdminOverview
      firstName={firstName}
      users={users}
      bookings={bookings}
      payments={payments}
      services={services}
      failedSources={failedSources}
    />
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminOverviewSkeleton />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
