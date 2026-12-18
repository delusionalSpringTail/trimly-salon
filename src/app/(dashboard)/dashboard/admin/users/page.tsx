import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import {
  CalendarCheck,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { auth } from "@/lib/auth";

// Sample placeholder data — replace with MongoDB queries
const upcomingAppointments = [
  {
    id: "apt-1",
    service: "Signature Haircut & Styling",
    specialist: "Nadia Rahman",
    date: "Dec 20, 2026",
    time: "3:00 PM",
    price: "$45",
    status: "Confirmed",
  },
  {
    id: "apt-2",
    service: "Hydrating Facial Treatment",
    specialist: "Maya Chen",
    date: "Dec 28, 2026",
    time: "11:30 AM",
    price: "$80",
    status: "Pending",
  },
];

async function UserFirstName() {
  const session = await auth.api.getSession({ headers: await headers() });
  return <>{session?.user?.name?.split(" ")[0] || "there"}</>;
}

export default function UserOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-7">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
            Welcome back,{" "}
            <Suspense
              fallback={
                <span className="inline-block h-6 w-20 animate-pulse rounded-md bg-neutral-200/80 align-middle" />
              }
            >
              <UserFirstName />
            </Suspense>
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Track your upcoming bookings and manage your Trimly account.
          </p>
        </div>
        <Link
          href="/services"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          <span>Book a service</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-500">
              Upcoming
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-100/70 text-fuchsia-700">
              <CalendarCheck className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            2
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Scheduled appointments
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-500">
              Completed
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100/70 text-emerald-700">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            7
          </p>
          <p className="mt-1 text-xs text-neutral-500">Visits completed</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-500">
              Total Spent
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100/70 text-purple-700">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            $415
          </p>
          <p className="mt-1 text-xs text-neutral-500">Sample total</p>
        </div>
      </section>

      {/* Upcoming Appointments List */}
      <section className="rounded-2xl border border-neutral-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <h3 className="text-base font-semibold text-neutral-950">
            Upcoming Appointments
          </h3>
          <Link
            href="/dashboard/user/appointments"
            className="text-xs font-semibold text-neutral-600 underline-offset-4 hover:text-neutral-950 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-neutral-100">
          {upcomingAppointments.map((apt) => (
            <div
              key={apt.id}
              className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold text-neutral-950">
                  {apt.service}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  with {apt.specialist} · {apt.date} at {apt.time}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-neutral-900">
                  {apt.price}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    apt.status === "Confirmed"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {apt.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
