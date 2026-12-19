import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { getServerSession } from "@/lib/session";
import { getBookingById, type Booking } from "@/lib/action";
import { getServerToken } from "@/lib/server-token";
import {
  formatBookingDate,
  formatCurrency,
  getBookingTotal,
  getCategoryLabel,
  getValidImageUrl,
} from "@/app/(dashboard)/_components/booking-utils";
import CheckoutButton from "./_components/checkout-button";

export const metadata: Metadata = {
  title: "Checkout — Trimly",
  description: "Review and pay for your confirmed Trimly appointment.",
};

type SearchParamsPromise = Promise<{
  bookingId?: string;
  canceled?: string;
}>;

function CheckoutSkeleton() {
  return (
    <div className="mx-auto w-full max-w-2xl animate-pulse space-y-5">
      <div className="h-8 w-44 rounded-lg bg-neutral-200/80" />
      <div className="space-y-4 rounded-3xl border border-neutral-200/80 bg-white p-7">
        <div className="flex gap-4">
          <div className="h-20 w-24 rounded-2xl bg-neutral-200/70" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-5 w-2/3 rounded bg-neutral-200/80" />
            <div className="h-4 w-1/2 rounded bg-neutral-200/60" />
          </div>
        </div>
        <div className="h-28 rounded-2xl bg-neutral-100" />
        <div className="h-12 rounded-full bg-neutral-200/80" />
      </div>
    </div>
  );
}

async function CheckoutContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const { bookingId, canceled } = await searchParams;
  const session = await getServerSession();

  const returnPath = bookingId
    ? `/checkout?bookingId=${encodeURIComponent(bookingId)}`
    : "/dashboard/user/appointments";

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(returnPath)}`);
  }

  if (!bookingId) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-neutral-200/80 bg-white px-6 py-14 text-center shadow-2xs">
        <AlertCircle className="h-8 w-8 text-neutral-400" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            No booking selected
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Choose a confirmed appointment to proceed to payment.
          </p>
        </div>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Go to My Appointments
        </Link>
      </div>
    );
  }

  let booking: Booking | null = null;
  let error: string | null = null;

  try {
    const token = await getServerToken();
    booking = await getBookingById(bookingId, token);
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Could not load booking details.";
  }

  if (error || !booking) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-14 text-center">
        <AlertCircle className="h-8 w-8 text-red-500" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            {error ? "Could not load checkout" : "Booking not found"}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {error || "This booking does not exist or may have been removed."}
          </p>
        </div>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to Appointments
        </Link>
      </div>
    );
  }

  if (booking.userId !== session.user.id) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-14 text-center">
        <AlertCircle className="h-8 w-8 text-red-500" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            Access denied
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            You can only pay for your own appointments.
          </p>
        </div>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to Appointments
        </Link>
      </div>
    );
  }

  if (booking.paymentStatus === "paid") {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-emerald-200/80 bg-white px-6 py-14 text-center shadow-2xs">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            Already paid
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Payment for <strong>{booking.serviceName}</strong> has already been
            completed.
          </p>
        </div>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          View My Appointments
        </Link>
      </div>
    );
  }

  if (booking.appointmentStatus !== "confirmed") {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-amber-200/80 bg-white px-6 py-14 text-center shadow-2xs">
        <Clock className="h-8 w-8 text-amber-500" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            Appointment not ready for payment
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {booking.appointmentStatus === "canceled"
              ? "This appointment has been canceled."
              : "Please wait until the admin confirms this appointment before paying."}
          </p>
        </div>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to Appointments
        </Link>
      </div>
    );
  }

  const price = Number(booking.price) || 0;
  const deposit = Number(booking.securityDeposit) || 0;
  const total = getBookingTotal(booking);
  const totalLabel = formatCurrency(total);
  const imgUrl = getValidImageUrl(booking.serviceImage);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
          Secure Checkout
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          Complete your payment
        </h1>
      </div>

      {canceled === "1" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            Stripe Checkout was canceled. No charge was made—you can try again
            whenever you&apos;re ready.
          </p>
        </div>
      )}

      <section className="space-y-6 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm sm:p-8">
        {/* Service Summary */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 sm:w-32">
            {imgUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imgUrl}
                alt={booking.serviceName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-7 w-7 text-neutral-400" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <span className="inline-block rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-700">
              {getCategoryLabel(booking.category)}
            </span>
            <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
              {booking.serviceName}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5 text-neutral-400" />
                {formatBookingDate(booking.bookingDate)}
              </span>
              {Number(booking.durationMinutes) > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-neutral-400" />
                  {booking.durationMinutes} min
                </span>
              )}
              {booking.area && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                  {booking.area}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-3 rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 text-sm sm:p-5">
          <div className="flex items-center justify-between text-neutral-600">
            <span>Service price</span>
            <span className="font-medium text-neutral-900">
              {formatCurrency(price)}
            </span>
          </div>

          <div className="flex items-center justify-between text-neutral-600">
            <span>Security deposit</span>
            <span className="font-medium text-neutral-900">
              {deposit > 0 ? formatCurrency(deposit) : "None"}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-neutral-200/80 pt-3 text-base font-bold text-neutral-950">
            <span>Total due</span>
            <span>{totalLabel}</span>
          </div>
        </div>

        {/* Action */}
        <div className="space-y-3">
          <CheckoutButton bookingId={booking._id} totalLabel={totalLabel} />

          <p className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Payments are processed securely by Stripe</span>
          </p>
        </div>
      </section>
    </div>
  );
}

export default function CheckoutPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50/35 via-purple-50/15 to-neutral-50">
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <Link
            href="/dashboard/user/appointments"
            aria-label="Back to appointments"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Appointments</span>
          </Link>

          <span className="h-5 w-px bg-neutral-200" aria-hidden="true" />

          <Link
            href="/"
            className="font-logo text-[28px] leading-none font-bold tracking-tight text-neutral-950 transition-opacity hover:opacity-80 sm:text-[32px]"
          >
            Trimly
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Suspense fallback={<CheckoutSkeleton />}>
          <CheckoutContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
