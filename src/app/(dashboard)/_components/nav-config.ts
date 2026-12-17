import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  CalendarCheck,
  User,
  Scissors,
  PlusSquare,
  CalendarRange,
  Users,
  CreditCard,
  CalendarClock,
  Clock,
} from "lucide-react";

export type DashboardRole = "user" | "admin" | "staff";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const ROLE_META: Record<
  DashboardRole,
  { label: string; basePath: string; badgeClass: string }
> = {
  user: {
    label: "Customer",
    basePath: "/dashboard/user",
    badgeClass: "bg-fuchsia-100/80 text-fuchsia-800 border-fuchsia-200/80",
  },
  admin: {
    label: "Admin",
    basePath: "/dashboard/admin",
    badgeClass: "bg-neutral-950 text-white border-neutral-950",
  },
  staff: {
    label: "Staff",
    basePath: "/dashboard/staff",
    badgeClass: "bg-purple-100/80 text-purple-800 border-purple-200/80",
  },
};

export const ROLE_NAV_ITEMS: Record<DashboardRole, NavItem[]> = {
  user: [
    {
      label: "Overview",
      href: "/dashboard/user",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "My Appointments",
      href: "/dashboard/user/appointments",
      icon: CalendarCheck,
    },
    {
      label: "My Profile",
      href: "/dashboard/profile",
      icon: User,
    },
  ],
  admin: [
    {
      label: "Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "Manage Services",
      href: "/dashboard/admin/services",
      icon: Scissors,
      exact: true,
    },
    {
      label: "Add / Update Service",
      href: "/dashboard/admin/services/manage",
      icon: PlusSquare,
    },
    {
      label: "Manage Appointments",
      href: "/dashboard/admin/appointments",
      icon: CalendarRange,
    },
    {
      label: "Manage Users",
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
    {
      label: "My Profile",
      href: "/dashboard/profile",
      icon: User,
    },
  ],
  staff: [
    {
      label: "Overview",
      href: "/dashboard/staff",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "My Schedule",
      href: "/dashboard/staff/schedule",
      icon: CalendarClock,
    },
    {
      label: "Availability",
      href: "/dashboard/staff/availability",
      icon: Clock,
    },
    {
      label: "My Profile",
      href: "/dashboard/profile",
      icon: User,
    },
  ],
};

export function normalizeRole(role?: string | null): DashboardRole {
  if (role === "admin" || role === "staff" || role === "user") {
    return role;
  }
  return "user";
}

export function isNavItemActive(pathname: string, item: NavItem): boolean {
  if (pathname === item.href) return true;
  if (!item.exact && pathname.startsWith(`${item.href}/`)) return true;
  return false;
}
