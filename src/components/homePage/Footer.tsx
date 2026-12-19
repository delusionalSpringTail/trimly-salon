import Link from "next/link";
import { ArrowRight, Lock, Mail, MapPin } from "lucide-react";

const EXPLORE_LINKS = [
  { label: "All services", href: "/services" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Featured services", href: "/#featured-services" },
  { label: "Categories", href: "/#categories" },
  { label: "Reviews", href: "/#reviews" },
  { label: "FAQ", href: "/#faq" },
];

const POPULAR_CATEGORIES = [
  { label: "Spa & Massage", href: "/services?category=spa-massage" },
  { label: "Haircut & Styling", href: "/services?category=haircut-styling" },
  { label: "Facial & Skincare", href: "/services?category=facial-skincare" },
  { label: "Barbering & Beard", href: "/services?category=barbering-beard" },
  { label: "Nails & Manicure", href: "/services?category=nails-manicure" },
  { label: "Wellness & Recovery", href: "/services?category=wellness-recovery" },
];

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 sm:pt-20 lg:px-10">
        {/* Top CTA Band */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-12 sm:flex-row sm:items-center sm:pb-14">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Ready for your next appointment?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400 sm:text-base">
              Browse trusted salons, barbershops, and wellness studios with
              upfront pricing and secure checkout.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/services"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
            >
              <span>Explore services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:py-14">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link
              href="/"
              className="font-logo text-[30px] font-bold tracking-tight text-white transition-opacity hover:opacity-80 md:text-[36px]"
            >
              Trimly
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
              Modern booking for hair salons, barbershops, skincare clinics, and
              recovery spas—all in one place.
            </p>

            <div className="mt-5 space-y-2.5 text-sm text-neutral-400">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-neutral-500" />
                <span>Gulshan, Banani, Dhanmondi &amp; across Dhaka</span>
              </p>
              <a
                href="mailto:support@trimly.com"
                className="flex w-fit items-center gap-2 transition-colors hover:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-neutral-500" />
                <span>support@trimly.com</span>
              </a>
            </div>
          </div>

          {/* Explore Column */}
          <nav aria-label="Explore" className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-neutral-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Popular Categories Column */}
          <nav aria-label="Popular categories" className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              Popular categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {POPULAR_CATEGORIES.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-neutral-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account & Hours Column */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              Account &amp; Hours
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/login"
                  className="text-neutral-300 transition-colors hover:text-white"
                >
                  Client &amp; staff sign in
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@trimly.com"
                  className="text-neutral-300 transition-colors hover:text-white"
                >
                  Contact support
                </a>
              </li>
            </ul>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-semibold text-white">Studio hours</p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                Daily · 9:00 AM – 8:00 PM
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>&copy; 2026 Trimly. All rights reserved.</p>

          <p className="inline-flex items-center gap-1.5 text-neutral-400">
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
            <span>Secured by Stripe Checkout</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
