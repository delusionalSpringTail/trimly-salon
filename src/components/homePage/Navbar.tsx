"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Menu,
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  User,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSession, signOut } from "@/lib/auth-client";

const navItems = [
  { label: "How it works", href: "/#how-it-works", isPageRoute: false },
  { label: "Services", href: "/services", isPageRoute: true },
  { label: "Categories", href: "/#categories", isPageRoute: false },
  { label: "Reviews", href: "/#reviews", isPageRoute: false },
  { label: "FAQ", href: "/#faq", isPageRoute: false },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isAuthenticated = Boolean(session?.user);
  const user = session?.user;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSignOut = async () => {
    setOpen(false);
    setProfileOpen(false);
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("Logged out successfully");
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  };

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

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {isPending ? (
            <div className="h-10 w-20 animate-pulse rounded-full bg-neutral-200/70 md:h-11" />
          ) : isAuthenticated && user ? (
            /* Logged-In User Profile Pill (h-10 md:h-11 to match Menu pill) */
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="User account menu"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-neutral-200/90 bg-white/95 pr-3 pl-1 shadow-2xs backdrop-blur-sm transition-all hover:border-neutral-300 hover:bg-white md:h-11 md:pr-3.5 md:pl-1.5"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User avatar"}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white">
                    {getInitials(user.name)}
                  </span>
                )}

                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-neutral-700 transition-transform duration-200",
                    profileOpen && "rotate-180",
                  )}
                />
              </button>

              {/* Profile Dropdown Menu */}
              {profileOpen && (
                <div
                  role="menu"
                  className="animate-in fade-in zoom-in-95 absolute right-0 mt-2.5 w-60 origin-top-right rounded-2xl border border-neutral-200/90 bg-white p-1.5 shadow-xl"
                >
                  {/* User Name & Email Header */}
                  <div className="border-b border-neutral-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-neutral-950">
                      {user.name || "Trimly User"}
                    </p>
                    {user.email && (
                      <p className="truncate text-xs text-neutral-500">
                        {user.email}
                      </p>
                    )}
                  </div>

                  {/* Navigation Routes */}
                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
                    >
                      <LayoutDashboard className="h-4 w-4 text-neutral-500" />
                      <span>Dashboard</span>
                    </Link>

                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
                    >
                      <User className="h-4 w-4 text-neutral-500" />
                      <span>Profile</span>
                    </Link>
                  </div>

                  {/* Log out Action */}
                  <div className="border-t border-neutral-100 pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Log out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Logged-Out Buttons: Log in + For business */
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium text-neutral-900 transition-colors hover:bg-black/5 md:h-11 md:text-base"
              >
                Log in
              </Link>

              <Link
                href="/register?role=salonOwner"
                className="hidden h-10 items-center rounded-full border border-neutral-200/90 bg-white/90 px-5 text-sm font-medium text-neutral-900 shadow-2xs backdrop-blur-sm transition-all hover:border-neutral-300 hover:bg-white sm:inline-flex md:h-11 md:text-base"
              >
                For business
              </Link>
            </>
          )}

          {/* Menu Hamburger Pill (h-10 md:h-11 to match Profile & For business pills) */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-full border border-neutral-200/90 bg-white/90 px-4 text-sm font-medium text-neutral-900 shadow-2xs backdrop-blur-sm transition-all hover:border-neutral-300 hover:bg-white md:h-11 md:px-5 md:text-base"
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

                  {!isAuthenticated && (
                    <Link
                      href="/register?role=salonOwner"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3.5 py-3.5 text-base font-medium text-neutral-800 transition-colors hover:bg-neutral-100 hover:text-neutral-950 md:text-[17px]"
                    >
                      <span>For business</span>
                      <ArrowUpRight className="h-4 w-4 text-neutral-500" />
                    </Link>
                  )}
                </nav>
              </div>

              {/* Bottom Auth Actions */}
              <div className="flex flex-col gap-3 border-t border-neutral-100 pt-6">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50/70 text-base font-medium text-red-600 transition-colors hover:bg-red-100/80"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log out</span>
                  </button>
                ) : (
                  <>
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
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
