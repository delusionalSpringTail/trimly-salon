import Link from "next/link";
import { headers } from "next/headers";
import { CalendarClock, Clock, CheckCircle2 } from "lucide-react";
import { auth } from "@/lib/auth";

// Sample placeholder data — replace with MongoDB queries
const todayBookings = [
  {
    id: "s-1",
    time: "10:00 AM",
    client: "Tania Islam",
    service: "Hair Spa & Blowout",
    duration: "60 min",
    status: "Confirmed",
  },
  {
    id: "s-2",
    time: "12:15 PM",
    client: "Rafiq Hasan",
    service: "Beard Trim & Fade",
    duration: "45 min",
    status: "In Progress",
  },
  {
    id: "s-3",
    time: "3:30 PM",
    client: "Emily Brooks",
    service: "Classic Facial",
    duration: "50 min",
    status: "Confirmed",
  },
];

export default async function StaffOverviewPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const firstName = session?.user?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-7">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
            Hello, {firstName}
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Review today&apos;s appointments and keep your availability updated.
          </p>
        </div>
        <Link
          href="/dashboard/staff/availability"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          <Clock className="h-4 w-4" />
          <span>Update availability</span>
        </Link>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-500">
              Today&apos;s Bookings
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100/70 text-purple-700">
              <CalendarClock className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            3
          </p>
          <p className="mt-1 text-xs text-neutral-500">2 remaining today</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-500">
              Open Hours
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-100/70 text-fuchsia-700">
              <Clock className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            36h
          </p>
          <p className="mt-1 text-xs text-neutral-500">Configured this week</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-500">
              Completed This Week
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100/70 text-emerald-700">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            14
          </p>
          <p className="mt-1 text-xs text-neutral-500">Appointments finished</p>
        </div>
      </section>

      {/* Today's Schedule */}
      <section className="rounded-2xl border border-neutral-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <h3 className="text-base font-semibold text-neutral-950">
            Today&apos;s Schedule
          </h3>
          <Link
            href="/dashboard/staff/schedule"
            className="text-xs font-semibold text-neutral-600 underline-offset-4 hover:text-neutral-950 hover:underline"
          >
            Full schedule
          </Link>
        </div>

        <div className="divide-y divide-neutral-100">
          {todayBookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <span className="w-20 shrink-0 text-sm font-semibold text-neutral-950">
                  {booking.time}
                </span>
                <div>
                  <p className="text-sm font-semibold text-neutral-950">
                    {booking.service}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {booking.client} · {booking.duration}
                  </p>
                </div>
              </div>
              <span
                className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  booking.status === "In Progress"
                    ? "bg-purple-50 text-purple-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {booking.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
