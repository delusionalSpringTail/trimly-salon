"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Ban,
  Loader2,
  Search,
  Users,
  X,
} from "lucide-react";
import { deleteUser, type AppUser, type UserRole } from "@/lib/action";
import { cn } from "@/lib/utils";

type RoleFilter = "all" | UserRole;

const ROLE_TABS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "user", label: "Users" },
  { value: "staff", label: "Staff" },
  { value: "admin", label: "Admins" },
];

const ROLE_BADGE_META: Record<
  UserRole,
  { label: string; className: string }
> = {
  admin: {
    label: "Admin",
    className: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800",
  },
  staff: {
    label: "Staff",
    className: "border-purple-200 bg-purple-50 text-purple-800",
  },
  user: {
    label: "User",
    className: "border-neutral-200 bg-neutral-100 text-neutral-700",
  },
};

function getNormalizedRole(role?: string): UserRole {
  if (role === "admin" || role === "staff") return role;
  return "user";
}

function getValidImageUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? trimmed
      : null;
  } catch {
    return null;
  }
}

function getInitials(name?: string, email?: string): string {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatJoinedDate(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function AdminUsersTable({
  initialUsers,
  currentUserId,
}: {
  initialUsers: AppUser[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deletedIds, setDeletedIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [blockTarget, setBlockTarget] = useState<AppUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const users = useMemo(
    () => initialUsers.filter((user) => !deletedIds[user._id]),
    [initialUsers, deletedIds]
  );

  const counts = useMemo(() => {
    const result: Record<RoleFilter, number> = {
      all: users.length,
      user: 0,
      staff: 0,
      admin: 0,
    };

    for (const item of users) {
      result[getNormalizedRole(item.role)] += 1;
    }

    return result;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return users.filter((item) => {
      if (roleFilter !== "all" && getNormalizedRole(item.role) !== roleFilter) {
        return false;
      }

      if (!q) return true;

      const name = (item.name || "").toLowerCase();
      const email = (item.email || "").toLowerCase();
      return name.includes(q) || email.includes(q);
    });
  }, [users, roleFilter, searchQuery]);

  useEffect(() => {
    if (!blockTarget || isDeleting) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBlockTarget(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [blockTarget, isDeleting]);

  const handleConfirmBlock = async () => {
    if (!blockTarget || isDeleting) return;

    setIsDeleting(true);
    try {
      await deleteUser(blockTarget._id, currentUserId);
      setDeletedIds((prev) => ({ ...prev, [blockTarget._id]: true }));
      toast.success(
        `${blockTarget.name || blockTarget.email} has been blocked and deleted.`
      );
      setBlockTarget(null);

      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete user."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const renderAvatar = (item: AppUser) => {
    const imgUrl = getValidImageUrl(item.image);
    const showImg = Boolean(imgUrl) && !failedImages[imgUrl as string];

    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200/80 bg-neutral-100 text-xs font-semibold text-neutral-700">
        {showImg && imgUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgUrl}
            alt={item.name || item.email}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [imgUrl]: true }))
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{getInitials(item.name, item.email)}</span>
        )}
      </div>
    );
  };

  const renderAction = (item: AppUser, fullWidth = false) => {
    if (item._id === currentUserId) {
      return (
        <span
          className={cn(
            "inline-flex h-9 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 px-3.5 text-xs font-semibold text-neutral-500",
            fullWidth && "w-full"
          )}
        >
          You
        </span>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setBlockTarget(item)}
        disabled={isDeleting}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50/70 px-3.5 text-xs font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-100/80 disabled:cursor-not-allowed disabled:opacity-50",
          fullWidth && "w-full"
        )}
      >
        <Ban className="h-3.5 w-3.5" />
        Block
      </button>
    );
  };

  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-neutral-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-neutral-950">
            No users found
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Registered accounts will appear here automatically.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {ROLE_TABS.map((tab) => {
            const active = roleFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setRoleFilter(tab.value)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm",
                  active
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px]",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-neutral-100 text-neutral-600"
                  )}
                >
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          {isRefreshing && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Syncing...
            </span>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or email..."
              className="h-10 w-full rounded-full border border-neutral-200 bg-white pr-4 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-neutral-400"
            />
          </div>
        </div>
      </div>

      {/* Empty Search/Filter Result */}
      {filteredUsers.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200/80 bg-white px-6 py-14 text-center shadow-2xs">
          <Search className="h-6 w-6 text-neutral-400" />
          <p className="text-sm font-semibold text-neutral-950">
            No matching users
          </p>
          <button
            type="button"
            onClick={() => {
              setRoleFilter("all");
              setSearchQuery("");
            }}
            className="mt-1 cursor-pointer text-xs font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-950"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Role</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Joined</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredUsers.map((item) => {
                    const role = getNormalizedRole(item.role);
                    const badge = ROLE_BADGE_META[role];

                    return (
                      <tr
                        key={item._id}
                        className="transition-colors hover:bg-neutral-50/60"
                      >
                        <td className="px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            {renderAvatar(item)}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-neutral-950">
                                {item.name?.trim() || "Unnamed User"}
                              </p>
                              <p className="truncate text-xs text-neutral-500">
                                {item.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                              badge.className
                            )}
                          >
                            {badge.label}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap text-neutral-700">
                          {formatJoinedDate(item.createdAt)}
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          {renderAction(item)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="space-y-3 md:hidden">
            {filteredUsers.map((item) => {
              const role = getNormalizedRole(item.role);
              const badge = ROLE_BADGE_META[role];

              return (
                <article
                  key={item._id}
                  className="space-y-3.5 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {renderAvatar(item)}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-neutral-950">
                          {item.name?.trim() || "Unnamed User"}
                        </p>
                        <p className="truncate text-xs text-neutral-500">
                          {item.email}
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        badge.className
                      )}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50/70 px-3 py-2 text-xs">
                    <span className="text-neutral-500">Joined</span>
                    <span className="font-medium text-neutral-800">
                      {formatJoinedDate(item.createdAt)}
                    </span>
                  </div>

                  {renderAction(item, true)}
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Block / Delete Confirmation Modal */}
      {blockTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="block-user-title"
          onClick={() => {
            if (!isDeleting) setBlockTarget(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="block-user-title"
                    className="text-lg font-bold tracking-tight text-neutral-950"
                  >
                    Block &amp; Delete User?
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    Are you sure you want to delete this user? This permanently
                    removes their account and cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setBlockTarget(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50/70 p-3.5">
              {renderAvatar(blockTarget)}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-950">
                  {blockTarget.name?.trim() || "Unnamed User"}
                </p>
                <p className="truncate text-xs text-neutral-500">
                  {blockTarget.email}
                </p>
              </div>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                  ROLE_BADGE_META[getNormalizedRole(blockTarget.role)].className
                )}
              >
                {ROLE_BADGE_META[getNormalizedRole(blockTarget.role)].label}
              </span>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setBlockTarget(null)}
                className="h-11 cursor-pointer rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmBlock()}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isDeleting ? "Deleting..." : "Yes, Delete User"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
