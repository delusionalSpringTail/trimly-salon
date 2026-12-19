"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  ExternalLink,
  Eye,
  Receipt,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import type { PaymentRecord } from "@/lib/action";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "paid" | "other";

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "other", label: "Other" },
];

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

function formatFullDateTime(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return `${parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  })} UTC`;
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

function getSessionStatusBadgeClass(status?: string): string {
  const normalized = (status || "").toLowerCase();
  if (normalized === "complete") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (normalized === "open") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  if (normalized === "expired") {
    return "border-red-200 bg-red-50 text-red-700";
  }
  return "border-neutral-200 bg-neutral-100 text-neutral-700";
}

function truncateId(value?: string | null, lead = 10, tail = 6): string {
  if (!value) return "—";
  if (value.length <= lead + tail + 3) return value;
  return `${value.slice(0, lead)}...${value.slice(-tail)}`;
}

export default function AdminTransactionsTable({
  initialPayments,
}: {
  initialPayments: PaymentRecord[];
}) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(
    null,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const payments = useMemo(
    () =>
      [...initialPayments].sort(
        (a, b) => getTimestamp(b.payment_date) - getTimestamp(a.payment_date),
      ),
    [initialPayments],
  );

  const stats = useMemo(() => {
    const paidRecords = payments.filter(isPaidRecord);
    const totalRevenue = paidRecords.reduce(
      (sum, item) => sum + (Number(item.amountTotal) || 0),
      0,
    );
    const currencies = Array.from(
      new Set(
        paidRecords
          .map((item) => (item.currency || "usd").toUpperCase())
          .filter(Boolean),
      ),
    );
    const primaryCurrency = currencies.length === 1 ? currencies[0] : "USD";
    const avgPayment =
      paidRecords.length > 0 ? totalRevenue / paidRecords.length : 0;

    return {
      totalCount: payments.length,
      paidCount: paidRecords.length,
      otherCount: payments.length - paidRecords.length,
      totalRevenue,
      avgPayment,
      primaryCurrency,
      hasMultipleCurrencies: currencies.length > 1,
    };
  }, [payments]);

  const counts: Record<StatusFilter, number> = {
    all: stats.totalCount,
    paid: stats.paidCount,
    other: stats.otherCount,
  };

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return payments.filter((item) => {
      const paid = isPaidRecord(item);
      if (statusFilter === "paid" && !paid) return false;
      if (statusFilter === "other" && paid) return false;

      if (!q) return true;

      const fields = [
        item.serviceName,
        item.customer_email,
        item.sessionId,
        item.payment_intent,
        item.bookingId,
        item.userId,
      ];

      return fields.some(
        (field) => typeof field === "string" && field.toLowerCase().includes(q),
      );
    });
  }, [payments, statusFilter, searchQuery]);

  useEffect(() => {
    if (!selectedPayment) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedPayment(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPayment]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (key: string, value?: string | null) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success("Copied to clipboard.");

      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedKey(null);
      }, 1800);
    } catch {
      toast.error("Could not copy value.");
    }
  };

  const renderCopyRow = (label: string, key: string, value?: string | null) => {
    const hasValue = Boolean(value && value.trim());
    const isCopied = copiedKey === key;

    return (
      <div className="flex items-center justify-between gap-3 py-2.5">
        <dt className="shrink-0 text-neutral-500">{label}</dt>
        <dd className="flex min-w-0 items-center gap-1.5">
          <code
            title={value || undefined}
            className="max-w-[170px] truncate rounded bg-neutral-200/70 px-2 py-0.5 font-mono text-[11px] text-neutral-800 select-all sm:max-w-[240px]"
          >
            {hasValue ? value : "—"}
          </code>
          {hasValue && (
            <button
              type="button"
              onClick={() => void handleCopy(key, value)}
              aria-label={`Copy ${label}`}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900"
            >
              {isCopied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </dd>
      </div>
    );
  };

  if (payments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-neutral-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
          <Receipt className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-neutral-950">
            No transactions yet
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Completed Stripe payments will show up here automatically.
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
              Total Revenue
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {formatPaymentAmount(stats.totalRevenue, stats.primaryCurrency)}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {stats.hasMultipleCurrencies
              ? "Combined across currencies"
              : `${stats.primaryCurrency} · paid bookings`}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Paid Transactions
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.paidCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Verified via Stripe Checkout
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Average Payment
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-50 text-fuchsia-700">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {formatPaymentAmount(stats.avgPayment, stats.primaryCurrency)}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Per paid transaction</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Total Records
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <CreditCard className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.totalCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {stats.otherCount > 0
              ? `${stats.otherCount} non-paid`
              : "All transactions paid"}
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm",
                  active
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px]",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-neutral-100 text-neutral-600",
                  )}
                >
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search service, email, or Stripe ID..."
            className="h-10 w-full rounded-full border border-neutral-200 bg-white pr-4 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-neutral-400"
          />
        </div>
      </div>

      {/* Empty Search/Filter Result */}
      {filteredPayments.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200/80 bg-white px-6 py-14 text-center shadow-2xs">
          <Search className="h-6 w-6 text-neutral-400" />
          <p className="text-sm font-semibold text-neutral-950">
            No matching transactions
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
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
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      Transaction ID
                    </th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Amount</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Date</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredPayments.map((item, idx) => {
                    const rowKey =
                      item._id ||
                      item.sessionId ||
                      `${item.bookingId || "pay"}-${idx}`;
                    const txId = item.payment_intent || item.sessionId;

                    return (
                      <tr
                        key={rowKey}
                        className="transition-colors hover:bg-neutral-50/60"
                      >
                        <td className="px-5 py-4">
                          <div className="min-w-0">
                            {item.serviceId ? (
                              <Link
                                href={`/services/${encodeURIComponent(item.serviceId)}`}
                                className="block truncate font-semibold text-neutral-950 hover:underline hover:underline-offset-4"
                              >
                                {item.serviceName || "Trimly Service"}
                              </Link>
                            ) : (
                              <p className="truncate font-semibold text-neutral-950">
                                {item.serviceName || "Trimly Service"}
                              </p>
                            )}
                            {item.bookingId && (
                              <p className="truncate font-mono text-[11px] text-neutral-400">
                                Booking {truncateId(item.bookingId, 6, 6)}
                              </p>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="min-w-0">
                            <p className="truncate text-neutral-800">
                              {item.customer_email || "—"}
                            </p>
                            {item.userId && (
                              <p className="truncate font-mono text-[11px] text-neutral-400">
                                User {truncateId(item.userId, 6, 6)}
                              </p>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <code
                            title={txId}
                            className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-700"
                          >
                            {truncateId(txId, 8, 6)}
                          </code>
                        </td>

                        <td className="px-4 py-4 font-semibold whitespace-nowrap text-neutral-950">
                          {formatPaymentAmount(item.amountTotal, item.currency)}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                              getPaymentBadgeClass(item.payment_status),
                            )}
                          >
                            {isPaidRecord(item) ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            {formatLabel(item.payment_status, "Unknown")}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap text-neutral-700">
                          {formatShortDate(item.payment_date)}
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedPayment(item)}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 text-xs font-semibold text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="space-y-3 md:hidden">
            {filteredPayments.map((item, idx) => {
              const rowKey =
                item._id ||
                item.sessionId ||
                `${item.bookingId || "pay"}-${idx}`;

              return (
                <article
                  key={rowKey}
                  className="space-y-3.5 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-950">
                        {item.serviceName || "Trimly Service"}
                      </p>
                      <p className="truncate text-xs text-neutral-500">
                        {item.customer_email || "No email"}
                      </p>
                    </div>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        getPaymentBadgeClass(item.payment_status),
                      )}
                    >
                      {formatLabel(item.payment_status, "Unknown")}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-neutral-100 bg-neutral-50/70 px-3 py-2.5 text-xs">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                        Amount
                      </p>
                      <p className="mt-0.5 font-semibold text-neutral-950">
                        {formatPaymentAmount(item.amountTotal, item.currency)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                        Date
                      </p>
                      <p className="mt-0.5 font-medium text-neutral-800">
                        {formatShortDate(item.payment_date)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedPayment(item)}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Full Details
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Full Payment Details Modal */}
      {selectedPayment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-details-title"
          onClick={() => setSelectedPayment(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
                  Payment Receipt
                </p>
                <h2
                  id="payment-details-title"
                  className="mt-0.5 text-lg font-bold tracking-tight text-neutral-950"
                >
                  {selectedPayment.serviceName || "Trimly Service"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Amount & Status Summary */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-100 bg-neutral-50/80 px-4 py-3.5">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  Amount Total
                </p>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-neutral-950">
                  {formatPaymentAmount(
                    selectedPayment.amountTotal,
                    selectedPayment.currency,
                  )}{" "}
                  <span className="text-xs font-semibold text-neutral-400 uppercase">
                    {selectedPayment.currency || "USD"}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    getPaymentBadgeClass(selectedPayment.payment_status),
                  )}
                >
                  Payment: {formatLabel(selectedPayment.payment_status)}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    getSessionStatusBadgeClass(selectedPayment.status),
                  )}
                >
                  Session: {formatLabel(selectedPayment.status)}
                </span>
              </div>
            </div>

            {/* Full Metadata List */}
            <dl className="mt-4 divide-y divide-neutral-200/70 rounded-2xl border border-neutral-200/80 bg-neutral-50/50 px-4 text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="shrink-0 text-neutral-500">Payment date</dt>
                <dd className="text-right font-medium text-neutral-900">
                  {formatFullDateTime(selectedPayment.payment_date)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="shrink-0 text-neutral-500">Customer email</dt>
                <dd className="truncate font-medium text-neutral-900">
                  {selectedPayment.customer_email || "—"}
                </dd>
              </div>

              {renderCopyRow(
                "Payment Intent",
                "payment_intent",
                selectedPayment.payment_intent,
              )}
              {renderCopyRow(
                "Stripe Session",
                "sessionId",
                selectedPayment.sessionId,
              )}
              {renderCopyRow(
                "Booking ID",
                "bookingId",
                selectedPayment.bookingId,
              )}
              {renderCopyRow("User ID", "userId", selectedPayment.userId)}
              {renderCopyRow(
                "Service ID",
                "serviceId",
                selectedPayment.serviceId,
              )}
            </dl>

            {/* Footer Actions */}
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              {selectedPayment.serviceId && (
                <Link
                  href={`/services/${encodeURIComponent(selectedPayment.serviceId)}`}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-50"
                >
                  <span>View Service</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}

              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="h-10 cursor-pointer rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
