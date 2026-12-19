import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type StepKey = "discover" | "book" | "pay";

interface StepItem {
  key: StepKey;
  number: string;
  title: string;
  description: string;
  highlight: string;
  icon: typeof Search;
  iconClass: string;
  accentHoverClass: string;
  badgeClass: string;
}

const STEPS: StepItem[] = [
  {
    key: "discover",
    number: "01",
    title: "Discover & Compare",
    description:
      "Browse salons, spas, and stylists by category, area, or price—with clear service durations and upfront deposit details.",
    highlight: "Upfront pricing",
    icon: Search,
    iconClass: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/80",
    accentHoverClass: "hover:border-fuchsia-200/90",
    badgeClass: "text-fuchsia-700 bg-fuchsia-50/80 border-fuchsia-200/70",
  },
  {
    key: "book",
    number: "02",
    title: "Pick Your Date",
    description:
      "Choose your preferred appointment date directly from the service page and track pending or confirmed status in your dashboard.",
    highlight: "Easy tracking",
    icon: CalendarDays,
    iconClass: "bg-purple-50 text-purple-700 border-purple-200/80",
    accentHoverClass: "hover:border-purple-200/90",
    badgeClass: "text-purple-700 bg-purple-50/80 border-purple-200/70",
  },
  {
    key: "pay",
    number: "03",
    title: "Pay Securely & Relax",
    description:
      "Complete payment through Stripe Checkout when you are ready, get instant payment verification, and show up stress-free.",
    highlight: "Stripe verified",
    icon: CreditCard,
    iconClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    accentHoverClass: "hover:border-emerald-200/90",
    badgeClass: "text-emerald-700 bg-emerald-50/80 border-emerald-200/70",
  },
];

const PREVIEW_DAYS = [
  { label: "Thu", day: "17", active: false },
  { label: "Fri", day: "18", active: false },
  { label: "Sat", day: "19", active: true },
  { label: "Sun", day: "20", active: false },
];

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    label: "Stripe-secured checkout",
  },
  {
    icon: Zap,
    label: "Instant-book options",
  },
  {
    icon: CheckCircle2,
    label: "Cancel pending bookings anytime",
  },
];

function StepPreview({ stepKey }: { stepKey: StepKey }) {
  if (stepKey === "discover") {
    return (
      <div
        aria-hidden="true"
        className="space-y-2.5 rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-3.5 transition-colors duration-300 group-hover:bg-white"
      >
        <div className="flex items-center gap-2 rounded-xl border border-neutral-200/80 bg-white px-3 py-2 text-xs text-neutral-400 shadow-2xs">
          <Search className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
          <span className="truncate">Spa, haircut, facial...</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 text-[10px] font-semibold text-white">
            Spa &amp; Massage
          </span>
          <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[10px] font-medium text-neutral-600">
            Haircut
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-700">
            <Zap className="h-2.5 w-2.5" />
            Instant
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200/70 bg-white px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-neutral-900">
              Aromatherapy Massage
            </p>
            <p className="text-[10px] text-neutral-500">90 min · Gulshan</p>
          </div>
          <span className="shrink-0 text-xs font-bold text-neutral-950">
            $120
          </span>
        </div>
      </div>
    );
  }

  if (stepKey === "book") {
    return (
      <div
        aria-hidden="true"
        className="space-y-2.5 rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-3.5 transition-colors duration-300 group-hover:bg-white"
      >
        <div className="grid grid-cols-4 gap-1.5">
          {PREVIEW_DAYS.map((slot) => (
            <div
              key={slot.label}
              className={cn(
                "flex flex-col items-center rounded-xl border py-2 text-center transition-colors",
                slot.active
                  ? "border-neutral-950 bg-neutral-950 text-white shadow-2xs"
                  : "border-neutral-200/80 bg-white text-neutral-600",
              )}
            >
              <span
                className={cn(
                  "text-[9px] font-semibold uppercase",
                  slot.active ? "text-neutral-300" : "text-neutral-400",
                )}
              >
                {slot.label}
              </span>
              <span className="mt-0.5 text-xs font-bold">{slot.day}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200/70 bg-white px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-neutral-900">
              Appointment requested
            </p>
            <p className="text-[10px] text-neutral-500">
              Sat, Dec 19 · Ready to pay
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
            Confirmed
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="space-y-2.5 rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-3.5 transition-colors duration-300 group-hover:bg-white"
    >
      <div className="flex items-center justify-between rounded-xl border border-neutral-200/70 bg-white px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-neutral-950 text-white">
            <Lock className="h-3 w-3" />
          </span>
          <span className="text-xs font-semibold text-neutral-900">
            Stripe Checkout
          </span>
        </div>
        <span className="text-[10px] font-semibold text-neutral-400 uppercase">
          USD
        </span>
      </div>

      <div className="space-y-2 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3 py-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-neutral-600">Service + deposit</span>
          <span className="font-bold text-neutral-950">$145</span>
        </div>
        <div className="flex items-center justify-between border-t border-emerald-200/60 pt-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Payment verified
          </span>
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
            Paid
          </span>
        </div>
      </div>
    </div>
  );
}

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative scroll-mt-24 overflow-hidden bg-linear-to-br from-fuchsia-50/40 via-purple-50/20 to-neutral-50 py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-72 w-[760px] -translate-x-1/2 rounded-full bg-purple-200/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/90 bg-white px-3.5 py-1 text-[11px] font-semibold tracking-wider text-neutral-600 uppercase shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-600" />
            How it works
          </span>

          <h2
            id="how-it-works-heading"
            className="mt-4 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl"
          >
            Book self-care in three simple steps
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
            From discovering a trusted studio to verified Stripe checkout,
            everything happens smoothly in one place.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.key}
                className={cn(
                  "group relative flex h-full flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md",
                  step.accentHoverClass,
                  step.number === "03" && "md:col-span-2 lg:col-span-1",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wider",
                        step.badgeClass,
                      )}
                    >
                      STEP {step.number}
                    </span>

                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105",
                        step.iconClass,
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold tracking-tight text-neutral-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <StepPreview stepKey={step.key} />

                  <div className="flex items-center justify-between px-1 pt-0.5 text-xs">
                    <span className="font-medium text-neutral-500">
                      {step.highlight}
                    </span>
                    <span className="font-semibold text-neutral-300">
                      {step.number} / 03
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl border border-neutral-200/80 bg-white px-6 py-5 shadow-2xs lg:flex-row lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-neutral-700 sm:text-sm lg:justify-start">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2"
                >
                  <Icon className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item.label}</span>
                </span>
              );
            })}
          </div>

          <Link
            href="/services"
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 sm:w-auto"
          >
            <span>Explore Services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
