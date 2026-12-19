"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CalendarDays,
  Clock,
  Loader2,
  Lock,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { createBooking, type BookingPayload, type Service } from "@/lib/action";
import { cn } from "@/lib/utils";
import { formatPrice, getValidImageUrl } from "./service-utils";

function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const subscribe = () => () => {};
const getServerMinDate = () => "";

export default function ServiceBookingCard({ service }: { service: Service }) {
  const { data: session, isPending: isSessionPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const [bookingDate, setBookingDate] = useState("");
  const [dateError, setDateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNavigating, startTransition] = useTransition();

  const minDate = useSyncExternalStore(
    subscribe,
    getTodayLocalDate,
    getServerMinDate,
  );

  useEffect(() => {
    if (session?.user) {
      router.prefetch("/dashboard/user/appointments");
    }
  }, [session?.user, router]);

  const isAvailable = service.status === "active";
  const price = Number(service.price) || 0;
  const deposit = Number(service.securityDeposit) || 0;
  const total = price + deposit;
  const isBusy = isSessionPending || isSubmitting || isNavigating;

  const handleBookNow = async () => {
    if (isSessionPending) return;

    // 1. Not logged in -> send to login with callbackUrl back to this exact page
    if (!session?.user) {
      const returnPath = pathname || `/services/${service._id}`;
      router.push(`/login?callbackUrl=${encodeURIComponent(returnPath)}`);
      return;
    }

    if (!isAvailable) {
      toast.error("This service is not currently available for booking.");
      return;
    }

    // 2. Validate selected booking date
    if (!bookingDate) {
      setDateError("Please choose the date you want to book.");
      toast.error("Please select a booking date.");
      dateInputRef.current?.focus();
      return;
    }

    if (minDate && bookingDate < minDate) {
      setDateError("Please select today or a future date.");
      toast.error("Please select today or a future date.");
      dateInputRef.current?.focus();
      return;
    }

    setDateError(null);

    // 3. Build booking payload matching backend schema
    const payload: BookingPayload = {
      serviceId: service._id,
      serviceName: service.serviceName,
      category: service.category,
      durationMinutes: Number(service.durationMinutes) || 0,
      price,
      securityDeposit: deposit,
      area: service.area || "",
      address: service.address || "",
      instantBook: Boolean(service.instantBook),
      serviceImage: getValidImageUrl(service.images) ?? "",
      providerName: service.providerName || "",
      providerEmail: service.providerEmail || "",
      providerImage: service.providerImage || "",
      bookingDate,
      appointmentStatus: "pending",
      paymentStatus: "unpaid",
      userId: session.user.id,
      userEmail: session.user.email || "",
      userName: session.user.name || "",
      createdAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    try {
      await createBooking(payload);
      toast.success("Booking created! Redirecting to appointments...");

      startTransition(() => {
        router.push("/dashboard/user/appointments");
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not complete booking.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm lg:sticky lg:top-24">
      {/* Price Header */}
      <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-5">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
            Service Rate
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-neutral-950">
            {formatPrice(price)}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          {Number(service.durationMinutes) > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-800">
              <Clock className="h-3.5 w-3.5 text-neutral-500" />
              {service.durationMinutes} min
            </span>
          )}

          {service.instantBook && (
            <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-fuchsia-800">
              <Zap className="h-3 w-3" />
              Instant book
            </span>
          )}
        </div>
      </div>

      {/* Booking Date Selector */}
      <div className="mt-5 space-y-2">
        <label
          htmlFor="booking-date"
          className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase"
        >
          <CalendarDays className="h-3.5 w-3.5" />
          Select Date
        </label>
        <input
          ref={dateInputRef}
          id="booking-date"
          type="date"
          min={minDate || undefined}
          value={bookingDate}
          disabled={!isAvailable || isSubmitting || isNavigating}
          onChange={(e) => {
            setBookingDate(e.target.value);
            if (dateError) setDateError(null);
          }}
          className={cn(
            "h-12 w-full rounded-xl border bg-neutral-50/70 px-3.5 text-sm font-medium text-neutral-950 transition-all outline-none focus:bg-white",
            dateError
              ? "border-red-500 ring-2 ring-red-500/15"
              : "border-neutral-200 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10",
            (!isAvailable || isSubmitting || isNavigating) &&
              "cursor-not-allowed opacity-60",
          )}
        />
        {dateError && <p className="text-xs text-red-500">{dateError}</p>}
      </div>

      {/* Price Summary */}
      <div className="mt-5 space-y-2.5 rounded-2xl border border-neutral-100 bg-neutral-50/60 p-4 text-sm">
        <div className="flex items-center justify-between text-neutral-600">
          <span>Service price</span>
          <span className="font-medium text-neutral-900">
            {formatPrice(price)}
          </span>
        </div>

        <div className="flex items-center justify-between text-neutral-600">
          <span>Security deposit</span>
          <span className="font-medium text-neutral-900">
            {deposit > 0 ? formatPrice(deposit) : "None"}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-neutral-200/80 pt-2.5 font-semibold text-neutral-950">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      {/* Book Now Button */}
      <button
        type="button"
        onClick={handleBookNow}
        disabled={isBusy || (Boolean(session?.user) && !isAvailable)}
        className="mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white shadow-xs transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {(isSubmitting || isNavigating || isSessionPending) && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        <span>
          {isSessionPending
            ? "Loading..."
            : isSubmitting
              ? "Creating booking..."
              : isNavigating
                ? "Redirecting..."
                : !isAvailable && session?.user
                  ? "Currently unavailable"
                  : "Book Now"}
        </span>
      </button>

      {/* Status Note */}
      <p className="mt-3.5 flex items-center justify-center gap-1.5 text-center text-xs text-neutral-500">
        {session?.user ? (
          <>
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>Starts as pending · Unpaid until confirmed</span>
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
            <span>Sign in required to confirm your booking</span>
          </>
        )}
      </p>
    </div>
  );
}
