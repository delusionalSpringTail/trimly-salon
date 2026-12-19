import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Grid2x2,
  LogIn,
  Mail,
  Search,
} from "lucide-react";

const QUICK_LINKS = [
  {
    title: "Browse services",
    description: "Explore salons, barbershops, and wellness studios.",
    href: "/services",
    icon: Search,
  },
  {
    title: "Categories",
    description: "Jump straight to hair, skincare, massage, or nails.",
    href: "/#categories",
    icon: Grid2x2,
  },
  {
    title: "Your account",
    description: "Sign in to manage bookings and payment status.",
    href: "/login",
    icon: LogIn,
  },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-950">
      {/* Minimal Header */}
      <header className="border-b border-neutral-100 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="font-logo text-[30px] font-bold tracking-tight text-neutral-950 transition-opacity hover:opacity-80 md:text-[36px]"
          >
            Trimly
          </Link>

          <Link
            href="/services"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-950 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
          >
            <span>Explore services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col items-center justify-center bg-neutral-50/50 px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="mx-auto w-full max-w-3xl text-center">
          <p
            aria-hidden="true"
            className="font-logo text-[84px] leading-none font-bold tracking-tight tabular-nums text-neutral-950 sm:text-[116px]"
          >
            404
          </p>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
            Page not found
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-neutral-600 sm:text-base">
            This link may be outdated, moved, or the service you were looking
            for is no longer listed. Head back home or pick up where you left
            off below.
          </p>

          {/* Primary Actions */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to home</span>
            </Link>

            <Link
              href="/services"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-6 text-sm font-semibold text-neutral-950 transition-colors hover:border-neutral-300 hover:bg-neutral-50 sm:w-auto"
            >
              <span>Browse services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Quick Links */}
          <ul className="mt-14 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-sm"
                  >
                    <div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200/80 bg-neutral-50 text-neutral-800 transition-colors group-hover:border-neutral-950 group-hover:bg-neutral-950 group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>

                      <p className="mt-4 text-sm font-semibold text-neutral-950">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                        {item.description}
                      </p>
                    </div>

                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-neutral-950">
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-neutral-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-neutral-500 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <p>&copy; 2026 Trimly. All rights reserved.</p>

          <a
            href="mailto:support@trimly.com"
            className="inline-flex items-center gap-1.5 text-neutral-600 transition-colors hover:text-neutral-950"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>support@trimly.com</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
