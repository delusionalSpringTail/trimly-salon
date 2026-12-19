import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AlertCircle } from "lucide-react";
import { getServerSession } from "@/lib/session";
import { getAllBookings, type Booking } from "@/lib/action";
import { getServerToken } from "@/lib/server-token";
import AdminAppointmentsTable from "../../../_components/admin-appointments-table";
import { sortBookingsNewestFirst } from "../../../_components/booking-utils";
import { ROLE_META, normalizeRole } from "../../../_components/nav-config";

export const metadata: Metadata = {
  title: "Manage Appointments — Trimly",
};

function AdminAppointmentsSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-neutral-200/70 bg-white"
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-9 w-22 rounded-full bg-neutral-200/70" />
          ))}
        </div>
        <div className="h-10 w-full rounded-full bg-neutral-200/70 sm:w-72" />
      </div>

      <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white">
        <div className="h-11 bg-neutral-50" />
        <div className="divide-y divide-neutral-100">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-11 w-14 rounded-xl bg-neutral-200/70" />
                <div className="space-y-1.5">
                  <div className="h-4 w-40 rounded bg-neutral-200/80" />
                  <div className="h-3 w-28 rounded bg-neutral-200/60" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-8 w-24 rounded-full bg-neutral-100" />
                <div className="h-8 w-20 rounded-full bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

async function AdminAppointmentsContent() {
  await connection();
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/admin/appointments");
  }

  const role = normalizeRole(session.user.role);
  if (role !== "admin") {
    redirect(ROLE_META[role].basePath);
  }

  let bookings: Booking[] = [];
  let error: string | null = null;

  try {
    const token = await getServerToken();
    const data = await getAllBookings(token);
    bookings = Array.isArray(data) ? sortBookingsNewestFirst(data) : [];
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Could not load appointments.";
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-14 text-center">
        <AlertCircle className="h-7 w-7 text-red-500" />
        <div>
          <h2 className="text-base font-semibold text-neutral-950">
            Unable to load appointments
          </h2>
          <p className="mt-1 text-sm text-neutral-600">{error}</p>
        </div>
        <Link
          href="/dashboard/admin"
          className="mt-1 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to Admin Overview
        </Link>
      </div>
    );
  }

  return <AdminAppointmentsTable initialBookings={bookings} />;
}

export default function AdminAppointmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
          Admin Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950">
          Appointments
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Review customer bookings and update payment or appointment statuses.
        </p>
      </div>

      <Suspense fallback={<AdminAppointmentsSkeleton />}>
        <AdminAppointmentsContent />
      </Suspense>
    </div>
  );
}
