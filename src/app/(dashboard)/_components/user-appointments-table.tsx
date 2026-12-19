"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Image as ImageIcon,
  Loader2,
  Search,
  X,
} from "lucide-react";
import {
  cancelBooking,
  payBooking,
  type AppointmentStatus,
  type Booking,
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

type FilterTab = "all" | AppointmentStatus;

interface ActionModalState {
  type: "cancel" | "pay";
  booking: Booking;
}

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "canceled", label: "Canceled" },
];

export default function UserAppointmentsTable({
  initialBookings,
  userId,
}: {
  initialBookings: Booking[];
  userId: string;
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [updatedMap, setUpdatedMap] = useState<Record<string, Booking>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [actionModal, setActionModal] = useState<ActionModalState | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  // Merge fresh updates immediately while keeping server props as baseline
  const bookings = useMemo(
    () => initialBookings.map((item) => updatedMap[item._id] ?? item),
    [initialBookings, updatedMap]
  );

  const counts = useMemo(() => {
    const result: Record<FilterTab, number> = {
      all: bookings.length,
      pending: 0,
      confirmed: 0,
      canceled: 0,
    };

    for (const item of bookings) {
      if (item.appointmentStatus === "pending") result.pending += 1;
      else if (item.appointmentStatus === "confirmed") result.confirmed += 1;
      else if (item.appointmentStatus === "canceled") result.canceled += 1;
    }

    return result;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === "all") return bookings;
    return bookings.filter((item) => item.appointmentStatus === activeTab);
  }, [bookings, activeTab]);

  useEffect(() => {
    if (!actionModal || isMutating) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActionModal(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [actionModal, isMutating]);

  const markImageFailed = (url: string) => {
    setFailedImages((prev) => ({ ...prev, [url]: true }));
  };

  const handleConfirmAction = async () => {
    if (!actionModal || isMutating) return;

    const { type, booking: target } = actionModal;
    setIsMutating(true);

    try {
      if (type === "cancel") {
        const res = await cancelBooking(target._id, userId);
        const nextBooking: Booking = res.data ?? {
          ...target,
          appointmentStatus: "canceled",
        };
        setUpdatedMap((prev) => ({ ...prev, [target._id]: nextBooking }));
        toast.success("Appointment canceled.");
      } else {
        const res = await payBooking(target._id, userId);
        const nextBooking: Booking = res.data ?? {
          ...target,
          paymentStatus: "paid",
        };
        setUpdatedMap((prev) => ({ ...prev, [target._id]: nextBooking }));
        toast.success("Payment completed!");
      }

      setActionModal(null);
      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update appointment."
      );
    } finally {
      setIsMutating(false);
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
            onError={() => markImageFailed(imgUrl)}
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="h-4 w-4 text-neutral-400" />
        )}
      </div>
    );
  };

  const renderActionCell = (item: Booking, fullWidth = false) => {
    if (item.appointmentStatus === "pending") {
      return (
        <button
          type="button"
          onClick={() => setActionModal({ type: "cancel", booking: item })}
          disabled={isMutating}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50/70 px-3.5 text-xs font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-100/80 disabled:cursor-not-allowed disabled:opacity-50",
            fullWidth && "w-full"
          )}
        >
          <Ban className="h-3.5 w-3.5" />
          Cancel
        </button>
      );
    }

    if (item.appointmentStatus === "confirmed") {
      if (item.paymentStatus === "paid") {
        return (
          <span
            className={cn(
              "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-700",
              fullWidth && "w-full"
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Paid
          </span>
        );
      }

      return (
        <button
          type="button"
          onClick={() => setActionModal({ type: "pay", booking: item })}
          disabled={isMutating}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50",
            fullWidth && "w-full"
          )}
        >
          <CreditCard className="h-3.5 w-3.5" />
          Pay Now
        </button>
      );
    }

    return (
      <span className="text-xs font-medium text-neutral-400">
        {fullWidth ? "No action available" : "—"}
      </span>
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
            Browse available services and book your first appointment.
          </p>
        </div>
        <Link
          href="/services"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Explore Services
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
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
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        {isRefreshing && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Syncing...
          </span>
        )}
      </div>

      {/* Empty Filter Result */}
      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200/80 bg-white px-6 py-14 text-center shadow-2xs">
          <Search className="h-6 w-6 text-neutral-400" />
          <p className="text-sm font-semibold text-neutral-950">
            No {activeTab} appointments
          </p>
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className="mt-1 cursor-pointer text-xs font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-950"
          >
            Show all appointments
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table View */}
          <div className="hidden overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    <th className="px-5 py-3.5">Service</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Date</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Total</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Payment</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredBookings.map((item) => {
                    const statusMeta =
                      APPOINTMENT_STATUS_META[item.appointmentStatus] ??
                      APPOINTMENT_STATUS_META.pending;
                    const paymentMeta =
                      PAYMENT_STATUS_META[item.paymentStatus] ??
                      PAYMENT_STATUS_META.unpaid;

                    return (
                      <tr
                        key={item._id}
                        className="transition-colors hover:bg-neutral-50/60"
                      >
                        <td className="px-5 py-4">
                          <Link
                            href={`/services/${item.serviceId}`}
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

                        <td className="px-4 py-4 whitespace-nowrap text-neutral-700">
                          {formatBookingDate(item.bookingDate)}
                        </td>

                        <td className="px-4 py-4 font-semibold whitespace-nowrap text-neutral-950">
                          {formatCurrency(getBookingTotal(item))}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                              statusMeta.badgeClass
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                statusMeta.dotClass
                              )}
                            />
                            {statusMeta.label}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                              paymentMeta.badgeClass
                            )}
                          >
                            {paymentMeta.label}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          {renderActionCell(item)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Card View */}
          <div className="space-y-3 md:hidden">
            {filteredBookings.map((item) => {
              const statusMeta =
                APPOINTMENT_STATUS_META[item.appointmentStatus] ??
                APPOINTMENT_STATUS_META.pending;
              const paymentMeta =
                PAYMENT_STATUS_META[item.paymentStatus] ??
                PAYMENT_STATUS_META.unpaid;

              return (
                <article
                  key={item._id}
                  className="space-y-3.5 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/services/${item.serviceId}`}
                      className="flex min-w-0 items-center gap-3"
                    >
                      {renderThumbnail(item)}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-neutral-950">
                          {item.serviceName}
                        </p>
                        <p className="truncate text-xs text-neutral-500">
                          {getCategoryLabel(item.category)}
                        </p>
                      </div>
                    </Link>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        statusMeta.badgeClass
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          statusMeta.dotClass
                        )}
                      />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-neutral-100 bg-neutral-50/70 px-3 py-2.5 text-xs">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                        Date
                      </p>
                      <p className="mt-0.5 font-medium text-neutral-800">
                        {formatBookingDate(item.bookingDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                        Total
                      </p>
                      <p className="mt-0.5 font-semibold text-neutral-950">
                        {formatCurrency(getBookingTotal(item))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                        Payment
                      </p>
                      <span
                        className={cn(
                          "mt-0.5 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                          paymentMeta.badgeClass
                        )}
                      >
                        {paymentMeta.label}
                      </span>
                    </div>
                  </div>

                  {renderActionCell(item, true)}
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Cancel / Payment Confirmation Modal */}
      {actionModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            actionModal.type === "cancel"
              ? "Cancel appointment"
              : "Confirm payment"
          }
          onClick={() => {
            if (!isMutating) setActionModal(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-neutral-950">
                  {actionModal.type === "cancel"
                    ? "Cancel Appointment?"
                    : "Complete Payment"}
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  {actionModal.type === "cancel"
                    ? "This will mark your pending booking as canceled."
                    : "Review your appointment summary to confirm payment."}
                </p>
              </div>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => setActionModal(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2 rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Service</span>
                <span className="truncate font-semibold text-neutral-950">
                  {actionModal.booking.serviceName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Date</span>
                <span className="font-medium text-neutral-900">
                  {formatBookingDate(actionModal.booking.bookingDate)}
                </span>
              </div>
              {actionModal.type === "pay" && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-neutral-500">Service price</span>
                    <span className="font-medium text-neutral-900">
                      {formatCurrency(actionModal.booking.price)}
                    </span>
                  </div>
                  {Number(actionModal.booking.securityDeposit) > 0 && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-neutral-500">Security deposit</span>
                      <span className="font-medium text-neutral-900">
                        {formatCurrency(actionModal.booking.securityDeposit)}
                      </span>
                    </div>
                  )}
                </>
              )}
              <div className="flex items-center justify-between gap-3 border-t border-neutral-200/80 pt-2 font-semibold text-neutral-950">
                <span>Total</span>
                <span>{formatCurrency(getBookingTotal(actionModal.booking))}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isMutating}
                onClick={() => setActionModal(null)}
                className="h-11 cursor-pointer rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                Keep it
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => void handleConfirmAction()}
                className={cn(
                  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-colors disabled:opacity-60",
                  actionModal.type === "cancel"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-neutral-950 hover:bg-neutral-800"
                )}
              >
                {isMutating && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {actionModal.type === "cancel"
                    ? isMutating
                      ? "Canceling..."
                      : "Yes, Cancel"
                    : isMutating
                      ? "Processing..."
                      : `Pay ${formatCurrency(getBookingTotal(actionModal.booking))}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
