import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  Clock,
  CreditCard,
  Image as ImageIcon,
  MapPin,
  Wallet,
} from "lucide-react";
import { getServerSession } from "@/lib/session";
import { getBookingsByUserId, type Booking } from "@/lib/action";
import { getServerToken } from "@/lib/server-token";
import { cn } from "@/lib/utils";
import {
  APPOINTMENT_STATUS_META,
  PAYMENT_STATUS_META,
  formatBookingDate,
  formatCurrency,
  getBookingTotal,
  getCategoryLabel,
  getValidImageUrl,
  sortBookingsNewestFirst,
} from "../../_components/booking-utils";

export const metadata: Metadata = {
  title: "Overview — Trimly",
};

function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function UserOverviewSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-32 rounded-3xl border border-neutral-200/70 bg-white p-6" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-neutral-200/70 bg-white p-5"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-64 rounded-3xl border border-neutral-200/70 bg-white p-6 lg:col-span-5" />
        <div className="h-64 rounded-3xl border border-neutral-200/70 bg-white p-6 lg:col-span-7" />
      </div>
    </div>
  );
}

async function UserOverviewContent() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/user");
  }

  let bookings: Booking[] = [];
  let error: string | null = null;

  try {
    const token = await getServerToken();
    const data = await getBookingsByUserId(session.user.id, token);
    bookings = Array.isArray(data) ? sortBookingsNewestFirst(data) : [];
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Could not load your bookings.";
  }

  const today = getTodayLocalDate();
  const firstName = session.user.name?.trim().split(/\s+/)[0] || "there";

  const totalBookings = bookings.length;
  const pendingCount = bookings.filter(
    (b) => b.appointmentStatus === "pending",
  ).length;
  const confirmedCount = bookings.filter(
    (b) => b.appointmentStatus === "confirmed",
  ).length;
  const awaitingPayment = bookings.filter(
    (b) => b.appointmentStatus === "confirmed" && b.paymentStatus !== "paid",
  );
  const amountDue = awaitingPayment.reduce(
    (sum, b) => sum + getBookingTotal(b),
    0,
  );
  const totalSpent = bookings
    .filter((b) => b.paymentStatus === "paid")
    .reduce((sum, b) => sum + getBookingTotal(b), 0);

  const upcomingBookings = bookings
    .filter(
      (b) =>
        b.appointmentStatus !== "canceled" &&
        typeof b.bookingDate === "string" &&
        b.bookingDate >= today,
    )
    .sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));

  const nextAppointment = upcomingBookings[0] ?? null;
  const recentBookings = bookings.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Dashboard Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Track your bookings, check approval status, and manage payments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/services"
            className="inline-flex h-10 items-center justify-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Explore Services
          </Link>
          <Link
            href="/dashboard/user/appointments"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50"
          >
            Appointments
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {error ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-12 text-center">
          <AlertCircle className="h-7 w-7 text-red-500" />
          <div>
            <p className="text-sm font-semibold text-neutral-950">
              Could not load booking data
            </p>
            <p className="mt-1 text-xs text-neutral-600">{error}</p>
          </div>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  Total Bookings
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                  <CalendarDays className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
                {totalBookings}
              </p>
              <p className="mt-1 text-xs text-neutral-500">All time</p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  Pending
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
                {pendingCount}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Awaiting confirmation
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  Confirmed
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CalendarCheck2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
                {confirmedCount}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {awaitingPayment.length > 0
                  ? `${awaitingPayment.length} ready for payment`
                  : "All caught up"}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  Total Paid
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-50 text-fuchsia-700">
                  <Wallet className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
                {formatCurrency(totalSpent)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {amountDue > 0
                  ? `${formatCurrency(amountDue)} due on confirmed`
                  : "No pending balance"}
              </p>
            </div>
          </section>

          {/* Payment Due Callout (only shown if confirmed & unpaid exist) */}
          {awaitingPayment.length > 0 && (
            <section className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-2xs">
                  <CreditCard className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-neutral-950">
                    {awaitingPayment.length}{" "}
                    {awaitingPayment.length === 1
                      ? "appointment is confirmed and ready to pay"
                      : "appointments are confirmed and ready to pay"}
                  </p>
                  <p className="text-xs text-neutral-600">
                    Total due: {formatCurrency(amountDue)}
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/user/appointments"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
              >
                Go to Payment
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          )}

          {/* Main Grid: Next Upcoming + Recent Appointments */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Next Upcoming */}
            <section className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs lg:col-span-5">
              <h2 className="text-base font-semibold tracking-tight text-neutral-950">
                Next Upcoming
              </h2>

              {nextAppointment ? (
                (() => {
                  const statusMeta =
                    APPOINTMENT_STATUS_META[
                      nextAppointment.appointmentStatus
                    ] ?? APPOINTMENT_STATUS_META.pending;
                  const imgUrl = getValidImageUrl(nextAppointment.serviceImage);

                  return (
                    <div className="mt-4 space-y-4">
                      <Link
                        href={`/services/${nextAppointment.serviceId}`}
                        className="block overflow-hidden rounded-2xl border border-neutral-200/70 bg-neutral-100"
                      >
                        {imgUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imgUrl}
                            alt={nextAppointment.serviceName}
                            referrerPolicy="no-referrer"
                            className="aspect-[16/9] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="flex aspect-[16/9] w-full items-center justify-center text-neutral-400">
                            <ImageIcon className="h-8 w-8" />
                          </div>
                        )}
                      </Link>

                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/services/${nextAppointment.serviceId}`}
                            className="font-semibold text-neutral-950 hover:underline hover:underline-offset-4"
                          >
                            {nextAppointment.serviceName}
                          </Link>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                              statusMeta.badgeClass,
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                statusMeta.dotClass,
                              )}
                            />
                            {statusMeta.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5 text-neutral-400" />
                            {formatBookingDate(nextAppointment.bookingDate)}
                          </span>
                          {nextAppointment.area && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                              {nextAppointment.area}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between border-t border-neutral-100 pt-3">
                          <span className="text-sm font-bold text-neutral-950">
                            {formatCurrency(getBookingTotal(nextAppointment))}
                          </span>
                          <Link
                            href="/dashboard/user/appointments"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-800 hover:text-neutral-950 hover:underline hover:underline-offset-4"
                          >
                            Manage booking
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/60 px-5 py-12 text-center">
                  <CalendarDays className="h-6 w-6 text-neutral-400" />
                  <p className="text-sm font-medium text-neutral-700">
                    No upcoming appointments
                  </p>
                  <Link
                    href="/services"
                    className="mt-1 text-xs font-semibold text-neutral-950 underline underline-offset-4"
                  >
                    Book a service
                  </Link>
                </div>
              )}
            </section>

            {/* Recent Appointments */}
            <section className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold tracking-tight text-neutral-950">
                  Recent Appointments
                </h2>
                {bookings.length > 0 && (
                  <Link
                    href="/dashboard/user/appointments"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 transition-colors hover:text-neutral-950"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              {recentBookings.length === 0 ? (
                <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/60 px-5 py-12 text-center">
                  <Clock className="h-6 w-6 text-neutral-400" />
                  <p className="text-sm font-medium text-neutral-700">
                    You haven&apos;t booked any services yet
                  </p>
                  <Link
                    href="/services"
                    className="mt-2 inline-flex h-9 items-center rounded-full bg-neutral-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
                  >
                    Explore Services
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-neutral-100">
                  {recentBookings.map((item) => {
                    const statusMeta =
                      APPOINTMENT_STATUS_META[item.appointmentStatus] ??
                      APPOINTMENT_STATUS_META.pending;
                    const paymentMeta =
                      PAYMENT_STATUS_META[item.paymentStatus] ??
                      PAYMENT_STATUS_META.unpaid;
                    const imgUrl = getValidImageUrl(item.serviceImage);

                    return (
                      <li
                        key={item._id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-0"
                      >
                        <Link
                          href={`/services/${item.serviceId}`}
                          className="flex min-w-0 flex-1 items-center gap-3"
                        >
                          <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-100">
                            {imgUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={imgUrl}
                                alt={item.serviceName}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="h-4 w-4 text-neutral-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-neutral-950">
                              {item.serviceName}
                            </p>
                            <p className="truncate text-xs text-neutral-500">
                              {formatBookingDate(item.bookingDate)} ·{" "}
                              {getCategoryLabel(item.category)}
                            </p>
                          </div>
                        </Link>

                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                              statusMeta.badgeClass,
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                statusMeta.dotClass,
                              )}
                            />
                            {statusMeta.label}
                          </span>
                          <span
                            className={cn(
                              "hidden items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold sm:inline-flex",
                              paymentMeta.badgeClass,
                            )}
                          >
                            {paymentMeta.label}
                          </span>
                          <span className="min-w-14 text-right text-sm font-semibold text-neutral-950">
                            {formatCurrency(getBookingTotal(item))}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export default function UserOverviewPage() {
  return (
    <Suspense fallback={<UserOverviewSkeleton />}>
      <UserOverviewContent />
    </Suspense>
  );
}
