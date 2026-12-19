"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { CalendarOff, Clock, Save } from "lucide-react";
import { cn } from "@/lib/utils";

interface DayAvailability {
  key: string;
  label: string;
  enabled: boolean;
  start: string;
  end: string;
}

const INITIAL_DAYS: DayAvailability[] = [
  { key: "sat", label: "Saturday", enabled: true, start: "09:00", end: "18:00" },
  { key: "sun", label: "Sunday", enabled: true, start: "10:00", end: "17:00" },
  { key: "mon", label: "Monday", enabled: true, start: "09:00", end: "18:00" },
  { key: "tue", label: "Tuesday", enabled: true, start: "09:00", end: "18:00" },
  { key: "wed", label: "Wednesday", enabled: true, start: "09:00", end: "18:00" },
  { key: "thu", label: "Thursday", enabled: true, start: "09:00", end: "18:00" },
  { key: "fri", label: "Friday", enabled: false, start: "09:00", end: "18:00" },
];

const UPCOMING_TIME_OFF = [
  {
    id: "off-1",
    date: "Fri, Dec 25",
    reason: "Holiday Break",
    status: "Approved",
  },
  {
    id: "off-2",
    date: "Thu, Dec 31",
    reason: "Personal Leave",
    status: "Approved",
  },
];

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export default function StaffAvailabilityPage() {
  const [days, setDays] = useState<DayAvailability[]>(INITIAL_DAYS);

  const activeDays = days.filter((day) => day.enabled);
  const totalHours = (
    activeDays.reduce((sum, day) => {
      const diff = toMinutes(day.end) - toMinutes(day.start);
      return sum + (diff > 0 ? diff : 0);
    }, 0) / 60
  )
    .toFixed(1)
    .replace(/\.0$/, "");

  const toggleDay = (key: string) => {
    setDays((prev) =>
      prev.map((day) =>
        day.key === key ? { ...day, enabled: !day.enabled } : day
      )
    );
  };

  const updateTime = (
    key: string,
    field: "start" | "end",
    value: string
  ) => {
    setDays((prev) =>
      prev.map((day) => (day.key === key ? { ...day, [field]: value } : day))
    );
  };

  const handleSave = () => {
    const invalidDay = days.find(
      (day) => day.enabled && toMinutes(day.end) <= toMinutes(day.start)
    );

    if (invalidDay) {
      toast.error(`End time must be after start time for ${invalidDay.label}.`);
      return;
    }

    toast.success("Availability updated (sample preview).");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Staff Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950">
            Availability
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Set your weekly working days and shift hours. (Sample preview data)
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </button>
      </section>

      {/* Weekly Hours */}
      <section className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-6 py-4">
          <h2 className="text-base font-semibold tracking-tight text-neutral-950">
            Weekly Working Hours
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-semibold text-neutral-700">
            <Clock className="h-3.5 w-3.5 text-neutral-500" />
            {activeDays.length} days · {totalHours} hrs / week
          </span>
        </div>

        <div className="divide-y divide-neutral-100">
          {days.map((day) => (
            <div
              key={day.key}
              className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={day.enabled}
                  aria-label={`Toggle ${day.label}`}
                  onClick={() => toggleDay(day.key)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                    day.enabled ? "bg-neutral-950" : "bg-neutral-200"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform",
                      day.enabled ? "translate-x-5.5" : "translate-x-0.5"
                    )}
                  />
                </button>
                <span
                  className={cn(
                    "text-sm font-semibold",
                    day.enabled ? "text-neutral-950" : "text-neutral-400"
                  )}
                >
                  {day.label}
                </span>
              </div>

              {day.enabled ? (
                <div className="flex items-center gap-2.5">
                  <input
                    type="time"
                    value={day.start}
                    aria-label={`${day.label} start time`}
                    onChange={(e) =>
                      updateTime(day.key, "start", e.target.value)
                    }
                    className="h-9 rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-sm text-neutral-900 outline-none focus:border-neutral-400 focus:bg-white"
                  />
                  <span className="text-xs font-medium text-neutral-400">
                    to
                  </span>
                  <input
                    type="time"
                    value={day.end}
                    aria-label={`${day.label} end time`}
                    onChange={(e) => updateTime(day.key, "end", e.target.value)}
                    className="h-9 rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-sm text-neutral-900 outline-none focus:border-neutral-400 focus:bg-white"
                  />
                </div>
              ) : (
                <span className="text-xs font-medium text-neutral-400">
                  Unavailable
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming Time Off */}
      <section className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-neutral-950">
            <CalendarOff className="h-4.5 w-4.5 text-neutral-500" />
            Upcoming Time Off
          </h2>
        </div>

        <ul className="divide-y divide-neutral-100">
          {UPCOMING_TIME_OFF.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 px-6 py-3.5"
            >
              <div>
                <p className="text-sm font-semibold text-neutral-950">
                  {item.date}
                </p>
                <p className="text-xs text-neutral-500">{item.reason}</p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {item.status}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
