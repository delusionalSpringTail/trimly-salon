import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ShieldCheck,
} from "lucide-react";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { getServerSession } from "@/lib/session";
import { checkoutVerify } from "@/lib/action";
import { getServerToken } from "@/lib/server-token";

export const metadata: Metadata = {
  title: "Payment Successful — Trimly",
  description: "Your Trimly appointment payment has been verified.",
};

type SearchParamsPromise = Promise<{ session_id?: string }>;

const formatDate = (unixSeconds: number) =>
  new Date(unixSeconds * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function SuccessSkeleton() {
  return (
    <div className="mx-auto w-full max-w-lg animate-pulse rounded-3xl border border-neutral-200/80 bg-white p-10">
      <div className="mx-auto h-16 w-16 rounded-full bg-neutral-200/80" />
      <div className="mx-auto mt-6 h-6 w-48 rounded bg-neutral-200/80" />
      <div className="mx-auto mt-3 h-4 w-72 rounded bg-neutral-200/60" />
      <div className="mt-8 h-44 rounded-2xl bg-neutral-100" />
      <div className="mt-6 h-12 rounded-full bg-neutral-200/80" />
    </div>
  );
}

async function CheckoutSuccessContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const { session_id } = await searchParams;

  if (!session_id) {
    notFound();
  }

  const currentSession = await getServerSession();
  if (!currentSession?.user) {
    redirect(
      `/login?callbackUrl=${encodeURIComponent(
        `/checkout/success?session_id=${session_id}`
      )}`
    );
  }

  let stripeSession: Stripe.Checkout.Session;
  try {
    stripeSession = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    });
  } catch (err) {
    console.error("Failed to retrieve Stripe session:", err);
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-14 text-center">
        <AlertCircle className="h-8 w-8 text-red-500" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            Invalid payment session
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            We could not verify this Stripe session ID.
          </p>
        </div>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to My Appointments
        </Link>
      </div>
    );
  }

  const bookingId = stripeSession.metadata?.bookingId || "";

  if (stripeSession.status === "open") {
    redirect(
      bookingId
        ? `/checkout?bookingId=${encodeURIComponent(bookingId)}`
        : "/dashboard/user/appointments"
    );
  }

  if (
    stripeSession.status !== "complete" ||
    stripeSession.payment_status !== "paid"
  ) {
    redirect(
      bookingId
        ? `/checkout?bookingId=${encodeURIComponent(bookingId)}&canceled=1`
        : "/dashboard/user/appointments"
    );
  }

  // Ensure the Stripe session belongs to the logged-in user
  if (stripeSession.metadata?.userId !== currentSession.user.id) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-14 text-center">
        <AlertCircle className="h-8 w-8 text-red-500" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            Access denied
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            This payment receipt does not belong to your account.
          </p>
        </div>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to My Appointments
        </Link>
      </div>
    );
  }

  // Save payment record in `payments` and mark booking as paid
  let verifyResult: { success: boolean; message?: string };
  try {
    const token = await getServerToken();
    verifyResult = await checkoutVerify(
      session_id,
      currentSession.user.id,
      token
    );
  } catch (err) {
    verifyResult = {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Unauthorized: Please sign in again.",
    };
  }

  if (!verifyResult.success) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-amber-200/80 bg-white px-6 py-14 text-center shadow-2xs">
        <AlertCircle className="h-8 w-8 text-amber-500" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            Payment received, verification pending
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {verifyResult.message ||
              "We received your Stripe payment, but could not sync it to your appointment yet."}
          </p>
        </div>
        <code className="max-w-full truncate rounded-lg bg-neutral-100 px-3 py-1.5 font-mono text-xs text-neutral-600 select-all">
          {session_id}
        </code>
        <Link
          href="/dashboard/user/appointments"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Go to My Appointments
        </Link>
      </div>
    );
  }

  const paymentIntent =
    typeof stripeSession.payment_intent === "object"
      ? stripeSession.payment_intent
      : null;
  const transactionId =
    paymentIntent?.id ??
    (typeof stripeSession.payment_intent === "string"
      ? stripeSession.payment_intent
      : stripeSession.id);

  // Stripe amounts are in minor units (cents) — divide by 100
  const amount = ((stripeSession.amount_total ?? 0) / 100).toLocaleString(
    "en-US",
    {
      style: "currency",
      currency: (stripeSession.currency || "usd").toUpperCase(),
    }
  );

  const serviceName =
    stripeSession.metadata?.serviceName ||
    stripeSession.line_items?.data?.[0]?.description ||
    "Trimly Appointment";
  const receiptEmail =
    stripeSession.customer_details?.email || stripeSession.customer_email;

  return (
    <section className="mx-auto w-full max-w-lg rounded-3xl border border-neutral-200/80 bg-white px-6 py-8 text-center shadow-sm sm:px-10 sm:py-10">
      <div className="flex justify-center">
        <span
          aria-hidden="true"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm ring-8 ring-emerald-50"
        >
          <Check strokeWidth={3} className="h-8 w-8" />
        </span>
      </div>

      <p className="mt-6 inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold tracking-wider text-emerald-700 uppercase">
        Payment Successful
      </p>

      <h1 className="mt-3 text-2xl font-bold tracking-tight text-neutral-950">
        Your booking is paid
      </h1>

      <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-neutral-600">
        We received your payment of{" "}
        <strong className="font-semibold text-neutral-950">{amount}</strong> for{" "}
        <strong className="font-semibold text-neutral-950">
          {serviceName}
        </strong>
        .
      </p>

      {/* Receipt Box */}
      <div className="mt-7 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 px-4 py-3.5 text-left">
        <div className="flex items-center gap-2">
          <ShieldCheck
            aria-hidden="true"
            className="h-4.5 w-4.5 shrink-0 text-emerald-600"
          />
          <span className="text-xs font-semibold text-neutral-800">
            Session verified
          </span>
          <code
            title={session_id}
            className="ml-auto max-w-[160px] truncate rounded bg-neutral-200/70 px-2 py-0.5 font-mono text-[11px] text-neutral-600 select-all sm:max-w-[200px]"
          >
            {session_id}
          </code>
        </div>

        <dl className="mt-3 divide-y divide-neutral-200/70 border-t border-neutral-200/70 pt-1 text-xs sm:text-[13px]">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-neutral-500">Transaction ID</dt>
            <dd className="min-w-0">
              <code
                title={transactionId}
                className="block max-w-[190px] truncate rounded bg-neutral-200/70 px-2 py-0.5 font-mono text-[11px] text-neutral-700 select-all sm:max-w-[230px]"
              >
                {transactionId}
              </code>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-neutral-500">Service</dt>
            <dd className="truncate font-medium text-neutral-950">
              {serviceName}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-neutral-500">Amount paid</dt>
            <dd className="font-semibold text-neutral-950">{amount}</dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-neutral-500">Payment date</dt>
            <dd className="whitespace-nowrap text-neutral-900">
              {formatDate(stripeSession.created)}
            </dd>
          </div>

          {receiptEmail && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-neutral-500">Receipt email</dt>
              <dd className="truncate text-neutral-900">{receiptEmail}</dd>
            </div>
          )}
        </dl>
      </div>

      <Link
        href="/dashboard/user/appointments"
        className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
      >
        <span>Go to My Appointments</span>
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </section>
  );
}

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50/35 via-purple-50/15 to-neutral-50">
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <Link
            href="/"
            aria-label="Back to home"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Home</span>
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
        <Suspense fallback={<SuccessSkeleton />}>
          <CheckoutSuccessContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
