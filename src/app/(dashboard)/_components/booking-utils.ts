import type { AppointmentStatus, Booking, PaymentStatus } from "@/lib/action";

const CATEGORY_LABELS: Record<string, string> = {
  "spa-massage": "Spa & Massage",
  "haircut-styling": "Haircut & Styling",
  "hair-coloring": "Hair Coloring",
  "facial-skincare": "Facial & Skincare",
  "nails-manicure": "Nails & Manicure",
  "barbering-beard": "Barbering & Beard",
  "waxing-threading": "Waxing & Threading",
  "makeup-lashes": "Makeup & Lashes",
  "body-treatment": "Body Treatment",
  "wellness-recovery": "Wellness & Recovery",
};

export const APPOINTMENT_STATUS_META: Record<
  AppointmentStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  pending: {
    label: "Pending",
    dotClass: "bg-amber-500",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  confirmed: {
    label: "Confirmed",
    dotClass: "bg-emerald-500",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  canceled: {
    label: "Canceled",
    dotClass: "bg-red-500",
    badgeClass: "border-red-200 bg-red-50 text-red-700",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  paid: {
    label: "Paid",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  unpaid: {
    label: "Unpaid",
    badgeClass: "border-neutral-200 bg-neutral-100 text-neutral-700",
  },
};

export function getCategoryLabel(category?: string): string {
  if (!category) return "Service";
  if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category];

  return category
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getBookingTotal(
  booking: Pick<Booking, "price" | "securityDeposit">
): number {
  const price = Number(booking.price) || 0;
  const deposit = Number(booking.securityDeposit) || 0;
  return price + deposit;
}

export function formatCurrency(amount?: number): string {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(safeValue) ? 0 : 2,
  }).format(safeValue);
}

export function formatBookingDate(dateStr?: string): string {
  if (!dateStr) return "—";

  // Parse YYYY-MM-DD in local time so the date never shifts by timezone
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const localDate = new Date(year, month, day);
    return localDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getValidImageUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? trimmed
      : null;
  } catch {
    return null;
  }
}

export function sortBookingsNewestFirst(bookings: Booking[]): Booking[] {
  return [...bookings].sort((a, b) => {
    const timeA = Date.parse(a.createdAt || "") || 0;
    const timeB = Date.parse(b.createdAt || "") || 0;
    return timeB - timeA;
  });
}
