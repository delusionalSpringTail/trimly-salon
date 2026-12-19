"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  DollarSign,
  Image as ImageIcon,
  Layers,
  Receipt,
  RefreshCw,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import type {
  AppUser,
  AppointmentStatus,
  Booking,
  PaymentRecord,
  PaymentStatus,
  Service,
  ServiceStatus,
  UserRole,
} from "@/lib/action";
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
} from "./booking-utils";

const ROLE_BADGE_META: Record<UserRole, { label: string; className: string }> =
  {
    admin: {
      label: "Admin",
      className: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800",
    },
    staff: {
      label: "Staff",
      className: "border-purple-200 bg-purple-50 text-purple-800",
    },
    user: {
      label: "User",
      className: "border-neutral-200 bg-neutral-100 text-neutral-700",
    },
  };

function getNormalizedRole(role?: string): UserRole {
  if (role === "admin" || role === "staff") return role;
  return "user";
}

function getAppointmentStatus(status?: string): AppointmentStatus {
  if (status === "confirmed" || status === "canceled") return status;
  return "pending";
}

function getPaymentStatus(status?: string): PaymentStatus {
  return status === "paid" ? "paid" : "unpaid";
}

function getServiceStatus(status?: string): ServiceStatus {
  if (status === "inactive" || status === "draft") return status;
  return "active";
}

function isPaidRecord(item: PaymentRecord): boolean {
  return (item.payment_status || "").toLowerCase() === "paid";
}

function getTimestamp(value?: string): number {
  if (!value) return 0;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? 0 : ms;
}

function formatPaymentAmount(
  amount?: number | null,
  currency?: string,
): string {
  if (
    amount === undefined ||
    amount === null ||
    !Number.isFinite(Number(amount))
  ) {
    return "—";
  }

  const numeric = Number(amount);
  const code = (currency || "usd").trim().toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
    }).format(numeric);
  } catch {
    return `$${numeric.toFixed(2)}`;
  }
}

function formatShortDate(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatLabel(value?: string, fallback = "Unknown"): string {
  if (!value) return fallback;
  return value.replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function getPaymentBadgeClass(status?: string): string {
  const normalized = (status || "").toLowerCase();
  if (normalized === "paid") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (normalized === "unpaid") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  return "border-neutral-200 bg-neutral-100 text-neutral-700";
}

function getInitials(name?: string, email?: string): string {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function getPercent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export default function AdminOverview({
  firstName,
  users,
  bookings,
  payments,
  services,
  failedSources,
}: {
  firstName: string;
  users: AppUser[];
  bookings: Booking[];
  payments: PaymentRecord[];
  services: Service[];
  failedSources: string[];
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const failedSet = useMemo(() => new Set(failedSources), [failedSources]);
  const usersUnavailable = failedSet.has("Users");
  const bookingsUnavailable = failedSet.has("Bookings");
  const paymentsUnavailable = failedSet.has("Transactions");
  const servicesUnavailable = failedSet.has("Services");

  const revenueStats = useMemo(() => {
    const paidRecords = payments.filter(isPaidRecord);
    const totalRevenue = paidRecords.reduce(
      (sum, item) => sum + (Number(item.amountTotal) || 0),
      0,
    );
    const currencies = Array.from(
      new Set(
        paidRecords
          .map((item) => (item.currency || "usd").trim().toUpperCase())
          .filter(Boolean),
      ),
    );
    const primaryCurrency = currencies.length === 1 ? currencies[0] : "USD";
    const avgPayment =
      paidRecords.length > 0 ? totalRevenue / paidRecords.length : 0;

    return {
      totalRevenue,
      paidCount: paidRecords.length,
      avgPayment,
      primaryCurrency,
      hasMultipleCurrencies: currencies.length > 1,
    };
  }, [payments]);

  const bookingStats = useMemo(() => {
    let pending = 0;
    let confirmed = 0;
    let canceled = 0;
    let paid = 0;
    let unpaid = 0;
    let unpaidActive = 0;
    let unpaidDueAmount = 0;

    for (const item of bookings) {
      const apptStatus = getAppointmentStatus(item.appointmentStatus);
      const payStatus = getPaymentStatus(item.paymentStatus);

      if (apptStatus === "pending") pending += 1;
      else if (apptStatus === "confirmed") confirmed += 1;
      else canceled += 1;

      if (payStatus === "paid") {
        paid += 1;
      } else {
        unpaid += 1;
        if (apptStatus !== "canceled") {
          unpaidActive += 1;
          unpaidDueAmount += getBookingTotal(item);
        }
      }
    }

    return {
      total: bookings.length,
      pending,
      confirmed,
      canceled,
      paid,
      unpaid,
      unpaidActive,
      unpaidDueAmount,
    };
  }, [bookings]);

  const userStats = useMemo(() => {
    let userCount = 0;
    let staffCount = 0;
    let adminCount = 0;

    for (const item of users) {
      const role = getNormalizedRole(item.role);
      if (role === "admin") adminCount += 1;
      else if (role === "staff") staffCount += 1;
      else userCount += 1;
    }

    return {
      total: users.length,
      userCount,
      staffCount,
      adminCount,
    };
  }, [users]);

  const serviceStats = useMemo(() => {
    let active = 0;
    let draft = 0;
    let inactive = 0;
    let instantBook = 0;
    const categoryCounts = new Map<string, number>();

    for (const item of services) {
      const st = getServiceStatus(item.status);
      if (st === "active") active += 1;
      else if (st === "draft") draft += 1;
      else inactive += 1;

      if (item.instantBook) instantBook += 1;

      const catKey = (item.category || "uncategorized").trim();
      categoryCounts.set(catKey, (categoryCounts.get(catKey) ?? 0) + 1);
    }

    const topCategories = Array.from(categoryCounts.entries())
      .map(([category, count]) => ({
        category,
        label: getCategoryLabel(category),
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      total: services.length,
      active,
      draft,
      inactive,
      instantBook,
      topCategories,
      maxCategoryCount: topCategories[0]?.count ?? 0,
    };
  }, [services]);

  const recentBookings = useMemo(
    () => sortBookingsNewestFirst([...bookings]).slice(0, 5),
    [bookings],
  );

  const recentPayments = useMemo(
    () =>
      [...payments]
        .sort(
          (a, b) => getTimestamp(b.payment_date) - getTimestamp(a.payment_date),
        )
        .slice(0, 5),
    [payments],
  );

  const recentUsers = useMemo(
    () =>
      [...users]
        .sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt))
        .slice(0, 5),
    [users],
  );

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  const renderServiceThumb = (url?: string | null, alt = "Service") => {
    const validUrl = getValidImageUrl(url ?? undefined);
    const showImg = Boolean(validUrl) && !failedImages[validUrl as string];

    return (
      <div className="flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-100">
        {showImg && validUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={validUrl}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [validUrl]: true }))
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="h-4 w-4 text-neutral-400" />
        )}
      </div>
    );
  };

  const renderUserAvatar = (user: AppUser) => {
    const validUrl = getValidImageUrl(user.image ?? undefined);
    const showImg = Boolean(validUrl) && !failedImages[validUrl as string];

    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200/80 bg-neutral-100 text-xs font-semibold text-neutral-700">
        {showImg && validUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={validUrl}
            alt={user.name || user.email}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [validUrl]: true }))
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{getInitials(user.name, user.email)}</span>
        )}
      </div>
    );
  };

  const statusRows = [
    {
      label: "Confirmed",
      count: bookingStats.confirmed,
      pct: getPercent(bookingStats.confirmed, bookingStats.total),
      barClass: "bg-emerald-500",
      textClass: "text-emerald-700",
    },
    {
      label: "Pending",
      count: bookingStats.pending,
      pct: getPercent(bookingStats.pending, bookingStats.total),
      barClass: "bg-amber-500",
      textClass: "text-amber-700",
    },
    {
      label: "Canceled",
      count: bookingStats.canceled,
      pct: getPercent(bookingStats.canceled, bookingStats.total),
      barClass: "bg-red-400",
      textClass: "text-red-700",
    },
  ];

  const paidPct = getPercent(bookingStats.paid, bookingStats.total);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs lg:flex-row lg:items-center lg:p-7">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Admin Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Live overview of revenue, appointments, users, and catalog activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 disabled:opacity-60"
          >
            <RefreshCw
              className={cn("h-4 w-4", isRefreshing && "animate-spin")}
            />
            <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
          </button>

          <Link
            href="/dashboard/admin/appointments"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            <span>Appointments</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Partial Data Warning */}
      {failedSources.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            Could not load:{" "}
            <span className="font-semibold">{failedSources.join(", ")}</span>.
            Showing live data for the remaining sections.
          </p>
        </div>
      )}

      {/* Primary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/dashboard/admin/transactions"
          className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs transition-colors hover:border-neutral-300"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Total Revenue
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {paymentsUnavailable
              ? "—"
              : formatPaymentAmount(
                  revenueStats.totalRevenue,
                  revenueStats.primaryCurrency,
                )}
          </p>
          <p className="mt-1 flex items-center justify-between text-xs text-neutral-500">
            <span>
              {paymentsUnavailable
                ? "Unavailable"
                : revenueStats.hasMultipleCurrencies
                  ? `${revenueStats.paidCount} paid (multi-currency)`
                  : `${revenueStats.paidCount} paid transactions`}
            </span>
            <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
          </p>
        </Link>

        <Link
          href="/dashboard/admin/appointments"
          className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs transition-colors hover:border-neutral-300"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Total Bookings
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <CalendarDays className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {bookingsUnavailable ? "—" : bookingStats.total}
          </p>
          <p className="mt-1 flex items-center justify-between text-xs text-neutral-500">
            <span>
              {bookingsUnavailable
                ? "Unavailable"
                : `${bookingStats.pending} pending · ${bookingStats.confirmed} confirmed`}
            </span>
            <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
          </p>
        </Link>

        <Link
          href="/dashboard/admin/users"
          className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs transition-colors hover:border-neutral-300"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Registered Users
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-50 text-fuchsia-700">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {usersUnavailable ? "—" : userStats.total}
          </p>
          <p className="mt-1 flex items-center justify-between text-xs text-neutral-500">
            <span>
              {usersUnavailable
                ? "Unavailable"
                : `${userStats.userCount} users · ${userStats.staffCount} staff · ${userStats.adminCount} admin`}
            </span>
            <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
          </p>
        </Link>

        <Link
          href="/dashboard/admin/services"
          className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs transition-colors hover:border-neutral-300"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Active Services
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {servicesUnavailable ? "—" : serviceStats.active}
          </p>
          <p className="mt-1 flex items-center justify-between text-xs text-neutral-500">
            <span>
              {servicesUnavailable
                ? "Unavailable"
                : `${serviceStats.total} total · ${serviceStats.draft} draft · ${serviceStats.inactive} inactive`}
            </span>
            <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
          </p>
        </Link>
      </section>

      {/* Action Required Strip */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/dashboard/admin/appointments"
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 transition-colors",
            !bookingsUnavailable && bookingStats.pending > 0
              ? "border-amber-200/90 bg-amber-50/60 hover:bg-amber-50"
              : "border-neutral-200/80 bg-white hover:border-neutral-300",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                !bookingsUnavailable && bookingStats.pending > 0
                  ? "bg-amber-100 text-amber-700"
                  : "bg-neutral-100 text-neutral-500",
              )}
            >
              <Clock className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-neutral-950">
                {bookingsUnavailable
                  ? "Pending Approvals"
                  : bookingStats.pending > 0
                    ? `${bookingStats.pending} Pending Approval`
                    : "No Pending Approvals"}
              </p>
              <p className="text-xs text-neutral-600">
                {bookingsUnavailable
                  ? "Data unavailable"
                  : bookingStats.pending > 0
                    ? "Review & confirm customer bookings"
                    : "All bookings are handled"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-neutral-400" />
        </Link>

        <Link
          href="/dashboard/admin/appointments"
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 transition-colors",
            !bookingsUnavailable && bookingStats.unpaidActive > 0
              ? "border-fuchsia-200/80 bg-fuchsia-50/50 hover:bg-fuchsia-50/80"
              : "border-neutral-200/80 bg-white hover:border-neutral-300",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                !bookingsUnavailable && bookingStats.unpaidActive > 0
                  ? "bg-fuchsia-100 text-fuchsia-700"
                  : "bg-neutral-100 text-neutral-500",
              )}
            >
              <Wallet className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-neutral-950">
                {bookingsUnavailable
                  ? "Unpaid Active Orders"
                  : bookingStats.unpaidActive > 0
                    ? `${bookingStats.unpaidActive} Unpaid Orders`
                    : "All Active Orders Paid"}
              </p>
              <p className="text-xs text-neutral-600">
                {bookingsUnavailable
                  ? "Data unavailable"
                  : bookingStats.unpaidActive > 0
                    ? `${formatCurrency(bookingStats.unpaidDueAmount)} balance due`
                    : "Zero outstanding balance"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-neutral-400" />
        </Link>

        <Link
          href="/dashboard/admin/services"
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 transition-colors",
            !servicesUnavailable &&
              serviceStats.draft + serviceStats.inactive > 0
              ? "border-neutral-300/90 bg-neutral-50/80 hover:bg-neutral-100/70"
              : "border-neutral-200/80 bg-white hover:border-neutral-300",
          )}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <Layers className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-neutral-950">
                {servicesUnavailable
                  ? "Unlisted Services"
                  : serviceStats.draft + serviceStats.inactive > 0
                    ? `${serviceStats.draft + serviceStats.inactive} Unlisted Services`
                    : "All Services Active"}
              </p>
              <p className="text-xs text-neutral-600">
                {servicesUnavailable
                  ? "Data unavailable"
                  : `${serviceStats.draft} draft · ${serviceStats.inactive} inactive`}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-neutral-400" />
        </Link>
      </section>

      {/* Breakdowns: Bookings Health & Service Categories */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight text-neutral-950">
                Booking Status Breakdown
              </h2>
              {!paymentsUnavailable && revenueStats.paidCount > 0 && (
                <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                  Avg.{" "}
                  {formatPaymentAmount(
                    revenueStats.avgPayment,
                    revenueStats.primaryCurrency,
                  )}
                </span>
              )}
            </div>

            {bookingsUnavailable ? (
              <p className="mt-6 text-sm text-neutral-500">
                Booking data is currently unavailable.
              </p>
            ) : bookingStats.total === 0 ? (
              <p className="mt-6 text-sm text-neutral-500">
                No bookings recorded yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {statusRows.map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-neutral-700">{row.label}</span>
                      <span className={row.textClass}>
                        {row.count} ({row.pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          row.barClass,
                        )}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!bookingsUnavailable && bookingStats.total > 0 && (
            <div className="mt-6 space-y-2 border-t border-neutral-100 pt-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-neutral-500">Payment Completion</span>
                <span className="text-emerald-700">
                  {bookingStats.paid} of {bookingStats.total} paid ({paidPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full bg-neutral-950 transition-all"
                  style={{ width: `${paidPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight text-neutral-950">
                Top Service Categories
              </h2>
              {!servicesUnavailable && (
                <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                  <Zap className="h-3 w-3" />
                  {serviceStats.instantBook} instant book
                </span>
              )}
            </div>

            {servicesUnavailable ? (
              <p className="mt-6 text-sm text-neutral-500">
                Service data is currently unavailable.
              </p>
            ) : serviceStats.topCategories.length === 0 ? (
              <p className="mt-6 text-sm text-neutral-500">
                No services in your catalog yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {serviceStats.topCategories.map((cat) => {
                  const widthPct =
                    serviceStats.maxCategoryCount > 0
                      ? Math.round(
                          (cat.count / serviceStats.maxCategoryCount) * 100,
                        )
                      : 0;

                  return (
                    <div key={cat.category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="truncate text-neutral-800">
                          {cat.label}
                        </span>
                        <span className="shrink-0 text-neutral-500">
                          {cat.count} {cat.count === 1 ? "service" : "services"}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-purple-500 transition-all"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4 text-xs">
            <span className="text-neutral-500">
              {servicesUnavailable
                ? "Catalog unavailable"
                : `${serviceStats.total} total services listed`}
            </span>
            <Link
              href="/dashboard/admin/services"
              className="inline-flex items-center gap-1 font-semibold text-neutral-900 hover:underline hover:underline-offset-4"
            >
              <span>Manage catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Appointments & Recent Transactions */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Recent Appointments */}
        <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
            <h2 className="text-base font-semibold tracking-tight text-neutral-950">
              Recent Appointments
            </h2>
            <Link
              href="/dashboard/admin/appointments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-700 hover:text-neutral-950"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {bookingsUnavailable ? (
            <p className="px-6 py-10 text-center text-sm text-neutral-500">
              Unable to load recent appointments.
            </p>
          ) : recentBookings.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <CalendarDays className="h-6 w-6 text-neutral-400" />
              <p className="text-sm text-neutral-500">No bookings yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {recentBookings.map((item) => {
                const apptMeta =
                  APPOINTMENT_STATUS_META[
                    getAppointmentStatus(item.appointmentStatus)
                  ];
                const payMeta =
                  PAYMENT_STATUS_META[getPaymentStatus(item.paymentStatus)];

                return (
                  <li
                    key={item._id}
                    className="flex flex-col gap-3 px-6 py-3.5 transition-colors hover:bg-neutral-50/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <Link
                      href={`/services/${encodeURIComponent(item.serviceId)}`}
                      className="flex min-w-0 items-center gap-3"
                    >
                      {renderServiceThumb(item.serviceImage, item.serviceName)}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-neutral-950 hover:underline hover:underline-offset-4">
                          {item.serviceName}
                        </p>
                        <p className="truncate text-xs text-neutral-500">
                          {item.userName || item.userEmail || "Customer"} ·{" "}
                          {formatBookingDate(item.bookingDate)}
                        </p>
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center justify-between gap-2.5 sm:flex-col sm:items-end sm:gap-1">
                      <span className="text-sm font-semibold text-neutral-950">
                        {formatCurrency(getBookingTotal(item))}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            apptMeta.badgeClass,
                          )}
                        >
                          {apptMeta.label}
                        </span>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            payMeta.badgeClass,
                          )}
                        >
                          {payMeta.label}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
            <h2 className="text-base font-semibold tracking-tight text-neutral-950">
              Recent Transactions
            </h2>
            <Link
              href="/dashboard/admin/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-700 hover:text-neutral-950"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {paymentsUnavailable ? (
            <p className="px-6 py-10 text-center text-sm text-neutral-500">
              Unable to load recent transactions.
            </p>
          ) : recentPayments.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <Receipt className="h-6 w-6 text-neutral-400" />
              <p className="text-sm text-neutral-500">No transactions yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {recentPayments.map((item, idx) => {
                const rowKey =
                  item._id ||
                  item.sessionId ||
                  `${item.bookingId || "pay"}-${idx}`;

                return (
                  <li
                    key={rowKey}
                    className="flex items-center justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-neutral-50/60"
                  >
                    <div className="min-w-0">
                      {item.serviceId ? (
                        <Link
                          href={`/services/${encodeURIComponent(item.serviceId)}`}
                          className="block truncate text-sm font-semibold text-neutral-950 hover:underline hover:underline-offset-4"
                        >
                          {item.serviceName || "Trimly Service"}
                        </Link>
                      ) : (
                        <p className="truncate text-sm font-semibold text-neutral-950">
                          {item.serviceName || "Trimly Service"}
                        </p>
                      )}
                      <p className="truncate text-xs text-neutral-500">
                        {item.customer_email || "No email"} ·{" "}
                        {formatShortDate(item.payment_date)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-semibold text-neutral-950">
                        {formatPaymentAmount(item.amountTotal, item.currency)}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                          getPaymentBadgeClass(item.payment_status),
                        )}
                      >
                        {isPaidRecord(item) && (
                          <CheckCircle2 className="h-2.5 w-2.5" />
                        )}
                        {formatLabel(item.payment_status, "Unknown")}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Newest Users */}
      <section className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <h2 className="text-base font-semibold tracking-tight text-neutral-950">
            Newest Users
          </h2>
          <Link
            href="/dashboard/admin/users"
            className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-700 hover:text-neutral-950"
          >
            <span>Manage users</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {usersUnavailable ? (
          <p className="px-6 py-10 text-center text-sm text-neutral-500">
            Unable to load users.
          </p>
        ) : recentUsers.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <Users className="h-6 w-6 text-neutral-400" />
            <p className="text-sm text-neutral-500">No registered users yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  <th className="px-6 py-3">User</th>
                  <th className="px-4 py-3 whitespace-nowrap">Role</th>
                  <th className="px-6 py-3 text-right whitespace-nowrap">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {recentUsers.map((user) => {
                  const badge = ROLE_BADGE_META[getNormalizedRole(user.role)];
                  return (
                    <tr
                      key={user._id}
                      className="transition-colors hover:bg-neutral-50/60"
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          {renderUserAvatar(user)}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-neutral-950">
                              {user.name?.trim() || "Unnamed User"}
                            </p>
                            <p className="truncate text-xs text-neutral-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                            badge.className,
                          )}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap text-neutral-600">
                        {formatShortDate(user.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
