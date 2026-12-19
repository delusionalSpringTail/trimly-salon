import type { Metadata } from "next";
import { CalendarDays, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Schedule — Trimly",
};

type SlotStatus = "completed" | "in-progress" | "confirmed" | "pending";

interface ScheduleItem {
  id: string;
  time: string;
  client: string;
  service: string;
  duration: string;
  status: SlotStatus;
}

interface ScheduleDay {
  day: string;
  shift: string;
  items: ScheduleItem[];
}

const SCHEDULE_DAYS: ScheduleDay[] = [
  {
    day: "Today · Sat, Dec 19",
    shift: "9:00 AM – 6:00 PM",
    items: [
      {
        id: "sch-1",
        time: "09:30 AM",
        client: "Nadia Rahman",
        service: "Signature Haircut & Styling",
        duration: "45 min",
        status: "completed",
      },
      {
        id: "sch-2",
        time: "11:00 AM",
        client: "Tariq Hasan",
        service: "Classic Beard Trim",
        duration: "30 min",
        status: "in-progress",
      },
      {
        id: "sch-3",
        time: "01:30 PM",
        client: "Farhana Karim",
        service: "Deep Cleansing Facial",
        duration: "60 min",
        status: "confirmed",
      },
      {
        id: "sch-4",
        time: "04:00 PM",
        client: "Rafiq Islam",
        service: "Hot Towel Shave & Cut",
        duration: "50 min",
        status: "confirmed",
      },
    ],
  },
  {
    day: "Tomorrow · Sun, Dec 20",
    shift: "10:00 AM – 5:00 PM",
    items: [
      {
        id: "sch-5",
        time: "10:30 AM",
        client: "Maya Chowdhury",
        service: "Hair Coloring & Gloss",
        duration: "90 min",
        status: "confirmed",
      },
      {
        id: "sch-6",
        time: "01:00 PM",
        client: "Imran Ahmed",
        service: "Fade Haircut & Wash",
        duration: "40 min",
        status: "pending",
      },
      {
        id: "sch-7",
        time: "03:00 PM",
        client: "Sadia Akter",
        service: "Express Manicure",
        duration: "45 min",
        status: "confirmed",
      },
    ],
  },
  {
    day: "Mon, Dec 21",
    shift: "9:00 AM – 6:00 PM",
    items: [
      {
        id: "sch-8",
        time: "10:00 AM",
        client: "Kamrul Hossain",
        service: "Classic Haircut",
        duration: "40 min",
        status: "confirmed",
      },
      {
        id: "sch-9",
        time: "12:30 PM",
        client: "Tania Sultana",
        service: "Blowout & Styling",
        duration: "45 min",
        status: "pending",
      },
      {
        id: "sch-10",
        time: "03:30 PM",
        client: "Arifur Rahman",
        service: "Scalp Detox Treatment",
        duration: "60 min",
        status: "confirmed",
      },
    ],
  },
];

const STATUS_STYLES: Record<SlotStatus, { label: string; className: string }> =
  {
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

export default function StaffSchedulePage() {
  const allItems = SCHEDULE_DAYS.flatMap((group) => group.items);
  const confirmedCount = allItems.filter(
    (item) => item.status === "confirmed",
  ).length;
  const pendingCount = allItems.filter(
    (item) => item.status === "pending",
  ).length;

  const summary = [
    {
      label: "Upcoming Slots",
      value: String(allItems.length),
      icon: CalendarDays,
      iconBg: "bg-neutral-100 text-neutral-700",
    },
    {
      label: "Confirmed",
      value: String(confirmedCount),
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending",
      value: String(pendingCount),
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-3 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Staff Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950">
            Schedule
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Your upcoming appointments grouped by day. (Sample preview data)
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3.5 py-1.5 text-xs font-semibold text-neutral-700">
          <Clock className="h-3.5 w-3.5 text-neutral-500" />3 Upcoming Days
        </span>
      </section>

      {/* Summary Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summary.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs"
            >
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-neutral-950">
                  {stat.value}
                </p>
              </div>
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl",
                  stat.iconBg,
                )}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
            </div>
          );
        })}
      </section>

      {/* Day Groups */}
      <div className="space-y-5">
        {SCHEDULE_DAYS.map((group) => (
          <section
            key={group.day}
            className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-6 py-4">
              <h2 className="text-base font-semibold tracking-tight text-neutral-950">
                {group.day}
              </h2>
              <span className="text-xs font-medium text-neutral-500">
                Shift: {group.shift}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    <th className="px-6 py-3 whitespace-nowrap">Time</th>
                    <th className="px-4 py-3 whitespace-nowrap">Client</th>
                    <th className="px-4 py-3 whitespace-nowrap">Service</th>
                    <th className="px-6 py-3 text-right whitespace-nowrap">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {group.items.map((item) => {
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
        ))}
      </div>
    </div>
  );
}
