"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Lock } from "lucide-react";

export default function CheckoutButton({
  bookingId,
  totalLabel,
}: {
  bookingId: string;
  totalLabel: string;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.url) {
        throw new Error(data?.error || "Could not start Stripe checkout.");
      }

      window.location.href = data.url;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to launch checkout."
      );
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCheckout()}
      disabled={isLoading}
      className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white shadow-xs transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Redirecting to Stripe...</span>
        </>
      ) : (
        <>
          <Lock className="h-4 w-4" />
          <span>Pay {totalLabel} with Stripe</span>
        </>
      )}
    </button>
  );
}
