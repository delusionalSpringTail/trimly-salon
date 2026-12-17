"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Menu, LogOut, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth-client";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  ROLE_META,
  ROLE_NAV_ITEMS,
  isNavItemActive,
  type DashboardRole,
} from "./nav-config";

export interface DashboardUser {
  name: string;
  email: string;
  image: string | null;
  role: DashboardRole;
}

interface SidebarContentProps {
  user: DashboardUser;
  pathname: string;
  onNavigate?: () => void;
  onSignOut: () => void;
}

function getInitials(name?: string | null) {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function SidebarContent({
  user,
  pathname,
  onNavigate,
  onSignOut,
}: SidebarContentProps) {
  const navItems = ROLE_NAV_ITEMS[user.role];
  const roleMeta = ROLE_META[user.role];

  return (
    <div className="flex h-full flex-col justify-between">
      {/* Top: Brand + Role Badge + Nav Links */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5">
          <Link
            href="/"
            onClick={onNavigate}
            className="font-logo text-[30px] font-bold tracking-tight text-neutral-950 transition-opacity hover:opacity-80"
          >
            Trimly
          </Link>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
              roleMeta.badgeClass,
            )}
          >
            {roleMeta.label}
          </span>
        </div>

        <nav className="mt-5 flex flex-col gap-1 px-3.5" aria-label="Dashboard">
          <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(pathname, item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-neutral-950 text-white shadow-2xs"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950",
                )}
              >
                <Icon
                  className={cn(
                    "h-4.5 w-4.5 shrink-0",
                    active ? "text-white" : "text-neutral-400",
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: User Card + Sign Out */}
      <div className="border-t border-neutral-100 p-4">
        <Link
          href="/dashboard/profile"
          onClick={onNavigate}
          className="mb-3 flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-neutral-50/60 p-2.5 transition-colors hover:border-neutral-300 hover:bg-neutral-100/70"
        >
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white">
              {getInitials(user.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-neutral-950">
              {user.name}
            </p>
            <p className="truncate text-xs text-neutral-500">{user.email}</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-red-200/80 bg-red-50/60 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-100/70"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = ROLE_NAV_ITEMS[user.role];
  const roleMeta = ROLE_META[user.role];
  const activeItem = navItems.find((item) => isNavItemActive(pathname, item));

  const handleSignOut = async () => {
    setMobileOpen(false);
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

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-fuchsia-50/40 via-purple-50/20 to-neutral-50">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[272px] lg:flex-col lg:border-r lg:border-neutral-200/80 lg:bg-white">
        <SidebarContent
          user={user}
          pathname={pathname}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[272px]">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label="Open dashboard menu"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-800 transition-colors hover:bg-neutral-50 lg:hidden"
              >
                <Menu className="h-4.5 w-4.5" />
              </SheetTrigger>

              <SheetContent side="left" className="w-[280px] p-0 sm:w-[300px]">
                <SheetHeader className="sr-only">
                  <SheetTitle>Trimly Dashboard Navigation</SheetTitle>
                </SheetHeader>
                <SidebarContent
                  user={user}
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                  onSignOut={handleSignOut}
                />
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-neutral-400 sm:inline">
                {roleMeta.label}
              </span>
              <span className="hidden text-neutral-300 sm:inline">/</span>
              <h1 className="font-semibold text-neutral-950">
                {activeItem?.label ?? "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 sm:text-sm"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Back to site</span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
