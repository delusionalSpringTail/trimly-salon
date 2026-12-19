import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { getServerSession } from "@/lib/session";
import { getBookingById } from "@/lib/action";
import { getServerToken } from "@/lib/server-token";

function isValidHttpUrl(value?: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentSession = await getServerSession();
    if (!currentSession?.user) {
      return NextResponse.json(
        { error: "You must be signed in to pay." },
        { status: 401 },
      );
    }

    const body = await request.json().catch(() => null);
    const bookingId =
      typeof body?.bookingId === "string" ? body.bookingId.trim() : "";

    if (!bookingId) {
      return NextResponse.json(
        { error: "Booking ID is required." },
        { status: 400 },
      );
    }

    const token = await getServerToken();
    const booking = await getBookingById(bookingId, token);
    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    if (booking.userId !== currentSession.user.id) {
      return NextResponse.json(
        { error: "You are not authorized to pay for this booking." },
        { status: 403 },
      );
    }

    if (booking.appointmentStatus !== "confirmed") {
      return NextResponse.json(
        { error: "Only confirmed appointments can be paid." },
        { status: 400 },
      );
    }

    if (booking.paymentStatus === "paid") {
      return NextResponse.json(
        { error: "This appointment is already paid." },
        { status: 400 },
      );
    }

    const priceCents = Math.max(
      0,
      Math.round((Number(booking.price) || 0) * 100),
    );
    const depositCents = Math.max(
      0,
      Math.round((Number(booking.securityDeposit) || 0) * 100),
    );
    const totalCents = priceCents + depositCents;

    if (totalCents < 50) {
      return NextResponse.json(
        { error: "Total payment amount must be at least $0.50 USD." },
        { status: 400 },
      );
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    if (priceCents > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: priceCents,
          product_data: {
            name: booking.serviceName,
            description: [
              booking.bookingDate ? `Date: ${booking.bookingDate}` : "",
              booking.durationMinutes > 0
                ? `${booking.durationMinutes} min`
                : "",
              booking.area || "",
            ]
              .filter(Boolean)
              .join(" · "),
            ...(isValidHttpUrl(booking.serviceImage)
              ? { images: [booking.serviceImage] }
              : {}),
          },
        },
      });
    }

    if (depositCents > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: depositCents,
          product_data: {
            name: `Security Deposit — ${booking.serviceName}`,
          },
        },
      });
    }

    const headersList = await headers();
    const host = headersList.get("x-forwarded-host") || headersList.get("host");
    const proto =
      headersList.get("x-forwarded-proto") ||
      (host?.startsWith("localhost") || host?.startsWith("127.0.0.1")
        ? "http"
        : "https");

    const origin =
      headersList.get("origin") ||
      (host
        ? `${proto}://${host}`
        : process.env.BETTER_AUTH_URL || "http://localhost:3000");

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      customer_email:
        currentSession.user.email || booking.userEmail || undefined,
      metadata: {
        bookingId: booking._id,
        serviceId: booking.serviceId || "",
        serviceName: (booking.serviceName || "").slice(0, 490),
        userId: currentSession.user.id,
        userEmail: currentSession.user.email || "",
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?bookingId=${encodeURIComponent(
        booking._id,
      )}&canceled=1`,
    });

    if (!checkoutSession.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err) {
    console.error("Error creating Stripe Checkout session:", err);
    const message =
      err instanceof Error ? err.message : "Failed to start checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
