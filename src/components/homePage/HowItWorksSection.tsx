import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CreditCard,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    number: "01",
    title: "Find a service",
    description:
      "Browse local salons, barbershops, and spas by category, area, or price with clear service durations upfront.",
    note: "Transparent pricing & deposits",
    icon: Search,
    iconClass: "bg-fuchsia-50 text-fuchsia-700",
    hoverBorderClass: "hover:border-fuchsia-200",
    checkClass: "text-fuchsia-600",
  },
  {
    number: "02",
    title: "Pick a date",
    description:
      "Choose your preferred appointment date directly on the service page and track its status from your dashboard.",
    note: "Live booking status updates",
    icon: CalendarDays,
    iconClass: "bg-purple-50 text-purple-700",
    hoverBorderClass: "hover:border-purple-200",
    checkClass: "text-purple-600",
  },
  {
    number: "03",
    title: "Pay securely",
    description:
      "Check out through Stripe when you are ready, get instant payment verification, and show up stress-free.",
    note: "Protected by Stripe Checkout",
    icon: CreditCard,
    iconClass: "bg-emerald-50 text-emerald-700",
    hoverBorderClass: "hover:border-emerald-200",
    checkClass: "text-emerald-600",
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 border-y border-neutral-100 bg-neutral-50/70"
    >
      <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-22 lg:px-10">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="how-it-works-heading"
              className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl"
            >
              How it works
            </h2>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-base">
              Book your next salon, barber, or spa appointment in three easy
              steps.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            <span>Browse services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Steps */}
        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-8">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isLast = index === STEPS.length - 1;

            return (
              <li
                key={step.number}
                className={cn(
                  "group relative flex h-full flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm lg:p-7",
                  step.hoverBorderClass,
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105",
                        step.iconClass,
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <span className="text-3xl font-bold tracking-tight tabular-nums text-neutral-200 transition-colors duration-200 group-hover:text-neutral-300">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-semibold tracking-tight text-neutral-950 sm:text-xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-neutral-100 pt-4 text-xs font-medium text-neutral-500">
                  <Check
                    className={cn("h-3.5 w-3.5 shrink-0", step.checkClass)}
                  />
                  <span>{step.note}</span>
                </div>

                {/* Desktop connector arrow centered in the lg:gap-8 gap */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -right-4 z-10 hidden h-7 w-7 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-400 shadow-2xs lg:flex"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
