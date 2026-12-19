"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  Image as ImageIcon,
  Loader2,
  Search,
  Wallet,
} from "lucide-react";
import {
  updateBookingStatus,
  type AppointmentStatus,
  type Booking,
  type PaymentStatus,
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
} from "./booking-utils";

type PaymentFilter = "all" | PaymentStatus;
type AppointmentFilter = "all" | AppointmentStatus;
type UpdatingField = "paymentStatus" | "appointmentStatus";

const PAYMENT_TABS: { value: PaymentFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
];

function getAppointmentStatus(value?: string): AppointmentStatus {
  if (value === "confirmed" || value === "canceled") return value;
  return "pending";
}

function getPaymentStatus(value?: string): PaymentStatus {
  return value === "paid" ? "paid" : "unpaid";
}

export default function AdminAppointmentsTable({
  initialBookings,
}: {
  initialBookings: Booking[];
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [appointmentFilter, setAppointmentFilter] =
    useState<AppointmentFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatedMap, setUpdatedMap] = useState<Record<string, Booking>>({});
  const [updatingFieldMap, setUpdatingFieldMap] = useState<
    Record<string, UpdatingField | undefined>
  >({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const bookings = useMemo(
    () => initialBookings.map((item) => updatedMap[item._id] ?? item),
    [initialBookings, updatedMap]
  );

  const stats = useMemo(() => {
    let paidCount = 0;
    let paidAmount = 0;
    let unpaidCount = 0;
    let unpaidDueAmount = 0;
    let pendingCount = 0;

    for (const item of bookings) {
      const total = getBookingTotal(item);
      const apptStatus = getAppointmentStatus(item.appointmentStatus);
      const payStatus = getPaymentStatus(item.paymentStatus);

      if (apptStatus === "pending") {
        pendingCount += 1;
      }

      if (payStatus === "paid") {
        paidCount += 1;
        paidAmount += total;
      } else {
        unpaidCount += 1;
        if (apptStatus !== "canceled") {
          unpaidDueAmount += total;
        }
      }
    }

    return {
      totalCount: bookings.length,
      paidCount,
      paidAmount,
      unpaidCount,
      unpaidDueAmount,
      pendingCount,
    };
  }, [bookings]);

  const tabCounts: Record<PaymentFilter, number> = {
    all: stats.totalCount,
    unpaid: stats.unpaidCount,
    paid: stats.paidCount,
  };

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return bookings.filter((item) => {
      const apptStatus = getAppointmentStatus(item.appointmentStatus);
      const payStatus = getPaymentStatus(item.paymentStatus);

      if (paymentFilter !== "all" && payStatus !== paymentFilter) return false;
      if (appointmentFilter !== "all" && apptStatus !== appointmentFilter) {
        return false;
      }

      if (!q) return true;

      const fields = [
        item.serviceName,
        item.userName,
        item.userEmail,
        item._id,
        item.paymentSessionId,
      ];

      return fields.some(
        (field) => typeof field === "string" && field.toLowerCase().includes(q)
      );
    });
  }, [bookings, paymentFilter, appointmentFilter, searchQuery]);

  const handleStatusUpdate = async (
    item: Booking,
    field: UpdatingField,
    nextValue: PaymentStatus | AppointmentStatus
  ) => {
    const currentValue =
      field === "paymentStatus"
        ? getPaymentStatus(item.paymentStatus)
        : getAppointmentStatus(item.appointmentStatus);

    if (currentValue === nextValue || updatingFieldMap[item._id]) return;

    setUpdatingFieldMap((prev) => ({ ...prev, [item._id]: field }));

    try {
      const payload =
        field === "paymentStatus"
          ? { paymentStatus: nextValue as PaymentStatus }
          : { appointmentStatus: nextValue as AppointmentStatus };

      const res = await updateBookingStatus(item._id, payload);
      const nextBooking: Booking = res.data ?? {
        ...item,
        ...payload,
      };

      setUpdatedMap((prev) => ({ ...prev, [item._id]: nextBooking }));

      if (field === "paymentStatus") {
        toast.success(
          `Payment marked as ${PAYMENT_STATUS_META[nextValue as PaymentStatus].label}.`
        );
      } else {
        toast.success(
          `Appointment marked as ${APPOINTMENT_STATUS_META[nextValue as AppointmentStatus].label}.`
        );
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update booking."
      );
    } finally {
      setUpdatingFieldMap((prev) => {
        const next = { ...prev };
        delete next[item._id];
        return next;
      });
    }
  };

  const renderThumbnail = (item: Booking) => {
    const imgUrl = getValidImageUrl(item.serviceImage);
    const showImg = Boolean(imgUrl) && !failedImages[imgUrl as string];

    return (
      <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-100">
        {showImg && imgUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgUrl}
            alt={item.serviceName}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [imgUrl]: true }))
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="h-4 w-4 text-neutral-400" />
        )}
      </div>
    );
  };

  const renderAppointmentSelect = (item: Booking, fullWidth = false) => {
    const value = getAppointmentStatus(item.appointmentStatus);
    const meta = APPOINTMENT_STATUS_META[value];
    const rowUpdatingField = updatingFieldMap[item._id];
    const isBusy = Boolean(rowUpdatingField);
    const isThisUpdating = rowUpdatingField === "appointmentStatus";

    return (
      <div className={cn("relative inline-flex items-center", fullWidth && "w-full")}>
        <select
          value={value}
          disabled={isBusy}
          aria-label={`Appointment status for ${item.serviceName}`}
          onChange={(e) =>
            void handleStatusUpdate(
              item,
              "appointmentStatus",
              e.target.value as AppointmentStatus
            )
          }
          className={cn(
            "h-8 cursor-pointer appearance-none rounded-full border pr-7 pl-3 text-xs font-semibold transition-colors outline-none focus:ring-2 focus:ring-neutral-950/15 disabled:cursor-not-allowed disabled:opacity-60",
            meta.badgeClass,
            fullWidth && "h-9 w-full"
          )}
        >
          <option value="pending" className="bg-white text-neutral-900">
            Pending
          </option>
          <option value="confirmed" className="bg-white text-neutral-900">
            Confirmed
          </option>
          <option value="canceled" className="bg-white text-neutral-900">
            Canceled
          </option>
        </select>

        <span className="pointer-events-none absolute right-2.5 flex items-center text-current opacity-70">
          {isThisUpdating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </span>
      </div>
    );
  };

  const renderPaymentSelect = (item: Booking, fullWidth = false) => {
    const value = getPaymentStatus(item.paymentStatus);
    const meta = PAYMENT_STATUS_META[value];
    const rowUpdatingField = updatingFieldMap[item._id];
    const isBusy = Boolean(rowUpdatingField);
    const isThisUpdating = rowUpdatingField === "paymentStatus";

    return (
      <div className={cn("space-y-1", fullWidth && "w-full")}>
        <div
          className={cn(
            "relative inline-flex items-center",
            fullWidth && "w-full"
          )}
        >
          <select
            value={value}
            disabled={isBusy}
            aria-label={`Payment status for ${item.serviceName}`}
            onChange={(e) =>
              void handleStatusUpdate(
                item,
                "paymentStatus",
                e.target.value as PaymentStatus
              )
            }
            className={cn(
              "h-8 cursor-pointer appearance-none rounded-full border pr-7 pl-3 text-xs font-semibold transition-colors outline-none focus:ring-2 focus:ring-neutral-950/15 disabled:cursor-not-allowed disabled:opacity-60",
              meta.badgeClass,
              fullWidth && "h-9 w-full"
            )}
          >
            <option value="unpaid" className="bg-white text-neutral-900">
              Unpaid
            </option>
            <option value="paid" className="bg-white text-neutral-900">
              Paid
            </option>
          </select>

          <span className="pointer-events-none absolute right-2.5 flex items-center text-current opacity-70">
            {isThisUpdating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        </div>

        {item.paymentSessionId && (
          <p
            title={`Stripe session: ${item.paymentSessionId}`}
            className="text-[10px] font-medium text-neutral-400"
          >
            Stripe verified
          </p>
        )}
      </div>
    );
  };

  if (bookings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-neutral-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
          <CalendarDays className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-neutral-950">
            No appointments yet
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Customer bookings will appear here automatically.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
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
            {stats.totalCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">All customer orders</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Paid Orders
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.paidCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {formatCurrency(stats.paidAmount)} collected
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Unpaid Orders
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-50 text-fuchsia-700">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.unpaidCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {formatCurrency(stats.unpaidDueAmount)} due (excl. canceled)
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Pending Approval
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.pendingCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Awaiting confirmation
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {PAYMENT_TABS.map((tab) => {
            const active = paymentFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setPaymentFilter(tab.value)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm",
                  active
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px]",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-neutral-100 text-neutral-600"
                  )}
                >
                  {tabCounts[tab.value]}
                </span>
              </button>
            );
          })}

          <div className="relative">
            <select
              value={appointmentFilter}
              aria-label="Filter by appointment status"
              onChange={(e) =>
                setAppointmentFilter(e.target.value as AppointmentFilter)
              }
              className="h-9 cursor-pointer appearance-none rounded-full border border-neutral-200 bg-white pr-8 pl-3.5 text-xs font-semibold text-neutral-700 outline-none focus:border-neutral-400 sm:text-sm"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="canceled">Canceled</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isRefreshing && (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-neutral-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Syncing...
            </span>
          )}

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search service, customer, or ID..."
              className="h-10 w-full rounded-full border border-neutral-200 bg-white pr-4 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-neutral-400"
            />
          </div>
        </div>
      </div>

      {/* Empty Filter Result */}
      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200/80 bg-white px-6 py-14 text-center shadow-2xs">
          <Search className="h-6 w-6 text-neutral-400" />
          <p className="text-sm font-semibold text-neutral-950">
            No matching appointments
          </p>
          <button
            type="button"
            onClick={() => {
              setPaymentFilter("all");
              setAppointmentFilter("all");
              setSearchQuery("");
            }}
            className="mt-1 cursor-pointer text-xs font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-950"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    <th className="px-5 py-3.5">Service</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Date</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Total</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      Appointment
                    </th>
                    <th className="px-5 py-3.5 whitespace-nowrap">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredBookings.map((item) => (
                    <tr
                      key={item._id}
                      className="transition-colors hover:bg-neutral-50/60"
                    >
                      <td className="px-5 py-4">
                        <Link
                          href={`/services/${encodeURIComponent(item.serviceId)}`}
                          className="group flex min-w-0 items-center gap-3"
                        >
                          {renderThumbnail(item)}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-neutral-950 group-hover:underline group-hover:underline-offset-4">
                              {item.serviceName}
                            </p>
                            <p className="truncate text-xs text-neutral-500">
                              {getCategoryLabel(item.category)}
                            </p>
                          </div>
                        </Link>
                      </td>

                      <td className="px-4 py-4">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-neutral-900">
                            {item.userName || "Customer"}
                          </p>
                          <p className="truncate text-xs text-neutral-500">
                            {item.userEmail || "—"}
                          </p>
                        </div>
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap text-neutral-700">
                        {formatBookingDate(item.bookingDate)}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <p className="font-semibold text-neutral-950">
                          {formatCurrency(getBookingTotal(item))}
                        </p>
                        {Number(item.securityDeposit) > 0 && (
                          <p className="text-[11px] text-neutral-400">
                            Incl. {formatCurrency(item.securityDeposit)} dep.
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        {renderAppointmentSelect(item)}
                      </td>

                      <td className="px-5 py-4 align-top whitespace-nowrap">
                        {renderPaymentSelect(item)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="space-y-3 md:hidden">
            {filteredBookings.map((item) => (
              <article
                key={item._id}
                className="space-y-3.5 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs"
              >
                <Link
                  href={`/services/${encodeURIComponent(item.serviceId)}`}
                  className="flex min-w-0 items-center gap-3"
                >
                  {renderThumbnail(item)}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-neutral-950">
                      {item.serviceName}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {getCategoryLabel(item.category)}
                    </p>
                  </div>
                </Link>

                <div className="grid grid-cols-2 gap-2 rounded-xl border border-neutral-100 bg-neutral-50/70 px-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Customer
                    </p>
                    <p className="mt-0.5 truncate font-medium text-neutral-900">
                      {item.userName || "Customer"}
                    </p>
                    <p className="truncate text-[11px] text-neutral-500">
                      {item.userEmail || "—"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Date · Total
                    </p>
                    <p className="mt-0.5 font-medium text-neutral-800">
                      {formatBookingDate(item.bookingDate)}
                    </p>
                    <p className="font-semibold text-neutral-950">
                      {formatCurrency(getBookingTotal(item))}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Appointment
                    </p>
                    {renderAppointmentSelect(item, true)}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Payment
                    </p>
                    {renderPaymentSelect(item, true)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
