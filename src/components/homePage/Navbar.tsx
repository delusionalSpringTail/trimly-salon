"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navItems = [
  { label: "How it works", href: "/#how-it-works", isPageRoute: false },
  { label: "Services", href: "/services", isPageRoute: true },
  { label: "Categories", href: "/#categories", isPageRoute: false },
  { label: "Reviews", href: "/#reviews", isPageRoute: false },
  { label: "FAQ", href: "/#faq", isPageRoute: false },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 w-full transition-all duration-200",
        scrolled
          ? "border-b border-neutral-200/80 bg-white/95 shadow-2xs backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 md:h-22 lg:px-10">
        {/* Brand Logo */}
        <Link
          href="/"
          className="font-logo text-[30px] font-bold tracking-tight text-neutral-950 transition-opacity hover:opacity-80 md:text-[36px]"
        >
          Trimly
        </Link>

        {/* Right Actions: Log in + For business + Menu Hamburger */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <Link
            href="/login"
            className="rounded-full px-4 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-black/5 md:text-base"
          >
            Log in
          </Link>

          <Link
            href="/register?role=salonOwner"
            className="hidden rounded-full border border-neutral-200/90 bg-white/90 px-5 py-2.5 text-sm font-medium text-neutral-900 shadow-2xs backdrop-blur-sm transition-all hover:border-neutral-300 hover:bg-white sm:inline-flex md:text-base"
          >
            For business
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-neutral-200/90 bg-white/90 px-4 py-2.5 text-sm font-medium text-neutral-900 shadow-2xs backdrop-blur-sm transition-all hover:border-neutral-300 hover:bg-white md:px-5 md:text-base"
            >
              <span>Menu</span>
              <Menu className="h-4 w-4 text-neutral-800 md:h-5 md:w-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="flex w-[320px] flex-col justify-between p-6 sm:w-[380px] sm:p-7"
            >
              <div>
                <SheetHeader className="border-b border-neutral-100 pb-5 text-left">
                  <SheetTitle className="font-logo text-[30px] font-bold tracking-tight text-neutral-950">
                    Trimly
                  </SheetTitle>
                </SheetHeader>

                {/* Navigation Links */}
                <nav className="mt-6 flex flex-col gap-1.5">
                  {navItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3.5 py-3.5 text-base font-medium text-neutral-800 transition-colors hover:bg-neutral-100 hover:text-neutral-950 md:text-[17px]"
                    >
                      <span>{item.label}</span>
                      {item.isPageRoute && (
                        <ArrowUpRight className="h-4 w-4 text-neutral-500" />
                      )}
                    </Link>
                  ))}

                  <Link
                    href="/register?role=salonOwner"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3.5 text-base font-medium text-neutral-800 transition-colors hover:bg-neutral-100 hover:text-neutral-950 md:text-[17px]"
                  >
                    <span>For business</span>
                    <ArrowUpRight className="h-4 w-4 text-neutral-500" />
                  </Link>
                </nav>
              </div>

              {/* Bottom Auth Actions */}
              <div className="flex flex-col gap-3 border-t border-neutral-100 pt-6">
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-12 w-full rounded-full bg-neutral-950 text-base font-medium text-white hover:bg-neutral-800",
                  )}
                >
                  Sign up
                </Link>

                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-12 w-full rounded-full border-neutral-200 text-base font-medium text-neutral-900 hover:bg-neutral-50",
                  )}
                >
                  Log in
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
