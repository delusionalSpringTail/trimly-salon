import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
} from "lucide-react";
import { getServerSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Staff Overview — Trimly",
};

type ScheduleStatus = "completed" | "in-progress" | "confirmed" | "pending";

const STATS = [
  {
    label: "Today's Bookings",
    value: "6",
    hint: "2 pending confirmation",
    icon: CalendarDays,
    iconBg: "bg-neutral-100 text-neutral-700",
  },
  {
    label: "Completed Today",
    value: "3",
    hint: "On schedule",
    icon: CheckCircle2,
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    label: "Repeat Clients",
    value: "48",
    hint: "+4 this month",
    icon: Users,
    iconBg: "bg-purple-50 text-purple-600",
  },
  {
    label: "Today's Revenue",
    value: "$420",
    hint: "Estimated total",
    icon: DollarSign,
    iconBg: "bg-fuchsia-50 text-fuchsia-700",
  },
];

const TODAY_SCHEDULE: {
  id: string;
  time: string;
  client: string;
  service: string;
  duration: string;
  price: string;
  status: ScheduleStatus;
}[] = [
  {
    id: "apt-1",
    time: "09:30 AM",
    client: "Nadia Rahman",
    service: "Signature Haircut & Styling",
    duration: "45 min",
    price: "$65",
    status: "completed",
  },
  {
    id: "apt-2",
    time: "11:00 AM",
    client: "Tariq Hasan",
    service: "Classic Beard Trim",
    duration: "30 min",
    price: "$35",
    status: "completed",
  },
  {
    id: "apt-3",
    time: "01:00 PM",
    client: "Farhana Karim",
    service: "Deep Cleansing Facial",
    duration: "60 min",
    price: "$95",
    status: "in-progress",
  },
  {
    id: "apt-4",
    time: "02:30 PM",
    client: "Rafiq Islam",
    service: "Hot Towel Shave & Cut",
    duration: "50 min",
    price: "$75",
    status: "confirmed",
  },
  {
    id: "apt-5",
    time: "04:00 PM",
    client: "Maya Chowdhury",
    service: "Hair Coloring & Gloss",
    duration: "90 min",
    price: "$150",
    status: "pending",
  },
];

const STATUS_STYLES: Record<
  ScheduleStatus,
  { label: string; className: string }
> = {
  completed: {
    label: "Completed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  "in-progress": {
    label: "In Progress",
    className: "border-purple-200 bg-purple-50 text-purple-700",
  },
  confirmed: {
    label: "Confirmed",
    className: "border-neutral-200 bg-neutral-100 text-neutral-700",
  },
  pending: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
};

function StaffOverviewSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-28 rounded-3xl border border-neutral-200/70 bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-neutral-200/70 bg-white"
          />
        ))}
      </div>
      <div className="h-72 rounded-3xl border border-neutral-200/70 bg-white" />
    </div>
  );
}

async function StaffOverviewContent() {
  await connection();
  const session = await getServerSession();
  const firstName = session?.user?.name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-col justify-between gap-3 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Staff Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Here is a quick snapshot of your day. (Sample preview data)
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
          <Clock className="h-3.5 w-3.5" />
          Shift: 9:00 AM – 6:00 PM
        </span>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  {stat.label}
                </p>
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl",
                    stat.iconBg,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-neutral-500">{stat.hint}</p>
            </div>
          );
        })}
      </section>

      {/* Today's Schedule */}
      <section className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
        <div className="border-b border-neutral-100 px-6 py-4">
          <h2 className="text-base font-semibold tracking-tight text-neutral-950">
            Today&apos;s Schedule
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                <th className="px-6 py-3 whitespace-nowrap">Time</th>
                <th className="px-4 py-3 whitespace-nowrap">Client</th>
                <th className="px-4 py-3 whitespace-nowrap">Service</th>
                <th className="px-4 py-3 whitespace-nowrap">Price</th>
                <th className="px-6 py-3 text-right whitespace-nowrap">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TODAY_SCHEDULE.map((item) => {
                const badge = STATUS_STYLES[item.status];
                return (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-neutral-50/60"
                  >
                    <td className="px-6 py-3.5 font-medium whitespace-nowrap text-neutral-900">
                      {item.time}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-neutral-700">
                      {item.client}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-neutral-950">
                        {item.service}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.duration}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-neutral-950">
                      {item.price}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          badge.className,
                        )}
                      >
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function StaffOverviewPage() {
  return (
    <Suspense fallback={<StaffOverviewSkeleton />}>
      <StaffOverviewContent />
    </Suspense>
  );
}
