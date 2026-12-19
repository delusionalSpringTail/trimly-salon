import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, Plus } from "lucide-react";
import { getServerSession } from "@/lib/session";
import { getBookingsByUserId, type Booking } from "@/lib/action";
import { getServerToken } from "@/lib/server-token";
import UserAppointmentsTable from "../../../_components/user-appointments-table";
import { sortBookingsNewestFirst } from "../../../_components/booking-utils";

export const metadata: Metadata = {
  title: "My Appointments — Trimly",
};

function AppointmentsSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-9 w-24 rounded-full bg-neutral-200/70" />
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white">
        <div className="h-11 bg-neutral-50" />
        <div className="divide-y divide-neutral-100">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-11 w-14 rounded-xl bg-neutral-200/70" />
                <div className="space-y-1.5">
                  <div className="h-4 w-44 rounded bg-neutral-200/80" />
                  <div className="h-3 w-28 rounded bg-neutral-200/60" />
                </div>
              </div>
              <div className="h-8 w-20 rounded-full bg-neutral-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

async function UserAppointmentsContent() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/user/appointments");
  }

  let bookings: Booking[] = [];
  let error: string | null = null;

  try {
    const token = await getServerToken();
    const data = await getBookingsByUserId(session.user.id, token);
    bookings = Array.isArray(data) ? sortBookingsNewestFirst(data) : [];
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Could not load your appointments.";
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
          href="/dashboard/user"
          className="mt-1 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to Overview
        </Link>
      </div>
    );
  }

  return (
    <UserAppointmentsTable
      initialBookings={bookings}
      userId={session.user.id}
    />
  );
}

export default function UserAppointmentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Cancel pending bookings or complete payment once confirmed.
          </p>
        </div>

        <Link
          href="/services"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          <Plus className="h-4 w-4" />
          Book Service
        </Link>
      </div>

      <Suspense fallback={<AppointmentsSkeleton />}>
        <UserAppointmentsContent />
      </Suspense>
    </div>
  );
}
