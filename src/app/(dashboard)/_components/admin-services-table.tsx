"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Image as ImageIcon,
  Layers,
  Loader2,
  Pencil,
  Search,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import {
  deleteService,
  updateService,
  type Service,
  type ServicePayload,
  type ServiceStatus,
} from "@/lib/action";
import { cn } from "@/lib/utils";
import {
  formatCurrency,
  getCategoryLabel,
  getValidImageUrl,
} from "./booking-utils";

type StatusFilter = "all" | ServiceStatus;

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "draft", label: "Draft" },
];

const STATUS_BADGE_META: Record<
  ServiceStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  active: {
    label: "Active",
    dotClass: "bg-emerald-500",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  inactive: {
    label: "Inactive",
    dotClass: "bg-red-500",
    badgeClass: "border-red-200 bg-red-50 text-red-700",
  },
  draft: {
    label: "Draft",
    dotClass: "bg-amber-500",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
};

const CATEGORY_OPTIONS = [
  { value: "spa-massage", label: "Spa & Massage" },
  { value: "haircut-styling", label: "Haircut & Styling" },
  { value: "hair-coloring", label: "Hair Coloring" },
  { value: "facial-skincare", label: "Facial & Skincare" },
  { value: "nails-manicure", label: "Nails & Manicure" },
  { value: "barbering-beard", label: "Barbering & Beard" },
  { value: "waxing-threading", label: "Waxing & Threading" },
  { value: "makeup-lashes", label: "Makeup & Lashes" },
  { value: "body-treatment", label: "Body Treatment" },
  { value: "wellness-recovery", label: "Wellness & Recovery" },
];

interface EditFormState {
  serviceName: string;
  category: string;
  durationMinutes: string;
  price: string;
  securityDeposit: string;
  area: string;
  address: string;
  instantBook: boolean;
  status: ServiceStatus;
  overview: string;
  imagesText: string;
  audienceText: string;
  facilitiesText: string;
  perksText: string;
  awardsText: string;
  providerName: string;
  providerEmail: string;
  providerImage: string;
}

function normalizeStatus(status?: string): ServiceStatus {
  if (status === "inactive" || status === "draft") return status;
  return "active";
}

function buildFormState(service: Service): EditFormState {
  return {
    serviceName: service.serviceName || "",
    category: service.category || "spa-massage",
    durationMinutes: String(service.durationMinutes ?? 60),
    price: String(service.price ?? 0),
    securityDeposit: String(service.securityDeposit ?? 0),
    area: service.area || "",
    address: service.address || "",
    instantBook: Boolean(service.instantBook),
    status: normalizeStatus(service.status),
    overview: service.overview || "",
    imagesText: Array.isArray(service.images) ? service.images.join("\n") : "",
    audienceText: Array.isArray(service.audience)
      ? service.audience.join(", ")
      : "",
    facilitiesText: Array.isArray(service.accessAndFacilities)
      ? service.accessAndFacilities.join(", ")
      : "",
    perksText: Array.isArray(service.bookingPerks)
      ? service.bookingPerks.join(", ")
      : "",
    awardsText: Array.isArray(service.awards) ? service.awards.join(", ") : "",
    providerName: service.providerName || "",
    providerEmail: service.providerEmail || "",
    providerImage: service.providerImage || "",
  };
}

function parseLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getCreatedTimestamp(value?: string): number {
  if (!value) return 0;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? 0 : ms;
}

const INPUT_CLASS =
  "h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 px-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-neutral-400 focus:bg-white";
const TEXTAREA_CLASS =
  "w-full rounded-xl border border-neutral-200 bg-neutral-50/50 px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-neutral-400 focus:bg-white";
const LABEL_CLASS =
  "mb-1.5 block text-[11px] font-semibold tracking-wider text-neutral-500 uppercase";

export default function AdminServicesTable({
  initialServices,
}: {
  initialServices: Service[];
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatedMap, setUpdatedMap] = useState<Record<string, Service>>({});
  const [deletedIds, setDeletedIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [editTarget, setEditTarget] = useState<Service | null>(null);
  const [form, setForm] = useState<EditFormState | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const services = useMemo(
    () =>
      initialServices
        .filter((item) => !deletedIds[item._id])
        .map((item) => updatedMap[item._id] ?? item)
        .sort(
          (a, b) =>
            getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt)
        ),
    [initialServices, deletedIds, updatedMap]
  );

  const stats = useMemo(() => {
    let activeCount = 0;
    let inactiveCount = 0;
    let draftCount = 0;
    let priceSum = 0;

    for (const item of services) {
      const st = normalizeStatus(item.status);
      if (st === "active") activeCount += 1;
      else if (st === "inactive") inactiveCount += 1;
      else draftCount += 1;

      priceSum += Number(item.price) || 0;
    }

    return {
      totalCount: services.length,
      activeCount,
      inactiveCount,
      draftCount,
      avgPrice: services.length > 0 ? priceSum / services.length : 0,
    };
  }, [services]);

  const tabCounts: Record<StatusFilter, number> = {
    all: stats.totalCount,
    active: stats.activeCount,
    inactive: stats.inactiveCount,
    draft: stats.draftCount,
  };

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return services.filter((item) => {
      const st = normalizeStatus(item.status);
      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (!q) return true;

      const fields = [
        item.serviceName,
        item.category,
        getCategoryLabel(item.category),
        item.area,
        item.address,
        item.providerName,
        item.providerEmail,
      ];

      return fields.some(
        (field) => typeof field === "string" && field.toLowerCase().includes(q)
      );
    });
  }, [services, statusFilter, searchQuery]);

  const currentCategory = form?.category;
  const categoryOptions =
    !currentCategory ||
    CATEGORY_OPTIONS.some((opt) => opt.value === currentCategory)
      ? CATEGORY_OPTIONS
      : [
          { value: currentCategory, label: getCategoryLabel(currentCategory) },
          ...CATEGORY_OPTIONS,
        ];

  // Close active modal on Escape and lock background scroll
  useEffect(() => {
    const modalOpen = Boolean(editTarget || deleteTarget);
    if (!modalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (editTarget && !isSaving) {
        setEditTarget(null);
        setForm(null);
      } else if (deleteTarget && !isDeleting) {
        setDeleteTarget(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [editTarget, deleteTarget, isSaving, isDeleting]);

  const openEditModal = (service: Service) => {
    setEditTarget(service);
    setForm(buildFormState(service));
  };

  const closeEditModal = () => {
    if (isSaving) return;
    setEditTarget(null);
    setForm(null);
  };

  const updateField = <K extends keyof EditFormState>(
    key: K,
    value: EditFormState[K]
  ) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editTarget || !form || isSaving) return;

    const trimmedName = form.serviceName.trim();
    if (!trimmedName) {
      toast.error("Service name is required.");
      return;
    }

    const durationMinutes = Number(form.durationMinutes);
    const price = Number(form.price);
    const securityDeposit = Number(form.securityDeposit);

    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
      toast.error("Duration must be greater than 0 minutes.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      toast.error("Price must be 0 or greater.");
      return;
    }

    if (!Number.isFinite(securityDeposit) || securityDeposit < 0) {
      toast.error("Security deposit must be 0 or greater.");
      return;
    }

    const payload: Partial<ServicePayload> = {
      serviceName: trimmedName,
      category: form.category.trim() || "spa-massage",
      durationMinutes,
      price,
      securityDeposit,
      area: form.area.trim(),
      address: form.address.trim(),
      instantBook: form.instantBook,
      status: form.status,
      overview: form.overview.trim(),
      images: parseLines(form.imagesText),
      audience: parseCommaList(form.audienceText),
      accessAndFacilities: parseCommaList(form.facilitiesText),
      bookingPerks: parseCommaList(form.perksText),
      awards: parseCommaList(form.awardsText),
      providerName: form.providerName.trim(),
      providerEmail: form.providerEmail.trim(),
      providerImage: form.providerImage.trim(),
    };

    setIsSaving(true);
    try {
      const res = await updateService(editTarget._id, payload);
      const serverDoc =
        res &&
        typeof res === "object" &&
        res.data &&
        typeof res.data === "object" &&
        "_id" in res.data
          ? (res.data as Service)
          : null;
      const nextService: Service = serverDoc ?? {
        ...editTarget,
        ...payload,
      };

      setUpdatedMap((prev) => ({ ...prev, [editTarget._id]: nextService }));
      toast.success("Service updated successfully.");
      setEditTarget(null);
      setForm(null);

      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update service."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);
    try {
      await deleteService(deleteTarget._id);
      setDeletedIds((prev) => ({ ...prev, [deleteTarget._id]: true }));
      toast.success(`"${deleteTarget.serviceName}" deleted.`);
      setDeleteTarget(null);

      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete service."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const renderThumbnail = (item: Service) => {
    const firstImg = Array.isArray(item.images) ? item.images[0] : undefined;
    const imgUrl = getValidImageUrl(firstImg ?? undefined);
    const showImg = Boolean(imgUrl) && !failedImages[imgUrl as string];

    return (
      <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-100">
        {showImg && imgUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgUrl}
            alt={item.serviceName}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [imgUrl]: true }))
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="h-4.5 w-4.5 text-neutral-400" />
        )}
      </div>
    );
  };

  const renderStatusBadge = (item: Service) => {
    const st = normalizeStatus(item.status);
    const meta = STATUS_BADGE_META[st];

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
            meta.badgeClass
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
          {meta.label}
        </span>

        {item.instantBook && (
          <span
            title="Instant Book enabled"
            className="inline-flex items-center gap-0.5 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-700"
          >
            <Zap className="h-2.5 w-2.5" />
            Instant
          </span>
        )}
      </div>
    );
  };

  const renderIconActions = (item: Service) => (
    <div className="inline-flex items-center justify-end gap-1.5">
      <Link
        href={`/services/${encodeURIComponent(item._id)}`}
        title="View service details"
        aria-label={`View ${item.serviceName}`}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950"
      >
        <ArrowUpRight className="h-4 w-4" />
      </Link>

      <button
        type="button"
        onClick={() => openEditModal(item)}
        title="Edit service"
        aria-label={`Edit ${item.serviceName}`}
        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950"
      >
        <Pencil className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => setDeleteTarget(item)}
        title="Delete service"
        aria-label={`Delete ${item.serviceName}`}
        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-red-200 bg-red-50/70 text-red-600 transition-colors hover:border-red-300 hover:bg-red-100/80 hover:text-red-700"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );

  if (services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-neutral-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
          <Layers className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-neutral-950">
            No services found
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Created services will appear here for management.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Total Services
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.totalCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">In catalog</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Active
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.activeCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Visible to customers</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Draft / Inactive
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {stats.draftCount + stats.inactiveCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {stats.draftCount} draft · {stats.inactiveCount} inactive
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              Avg. Price
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-50 text-fuchsia-700">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-neutral-950">
            {formatCurrency(stats.avgPrice)}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Before deposits</p>
        </div>
      </section>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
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
                  {tabCounts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          {isRefreshing && (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-neutral-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Syncing...
            </span>
          )}

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search service, area, or provider..."
              className="h-10 w-full rounded-full border border-neutral-200 bg-white pr-4 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-neutral-400"
            />
          </div>
        </div>
      </div>

      {/* Empty Search/Filter Result */}
      {filteredServices.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200/80 bg-white px-6 py-14 text-center shadow-2xs">
          <Search className="h-6 w-6 text-neutral-400" />
          <p className="text-sm font-semibold text-neutral-950">
            No matching services
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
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
                    <th className="px-5 py-3.5">Service</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      Area &amp; Duration
                    </th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Price</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredServices.map((item) => (
                    <tr
                      key={item._id}
                      className="transition-colors hover:bg-neutral-50/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex min-w-0 items-center gap-3.5">
                          {renderThumbnail(item)}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-neutral-950">
                              {item.serviceName}
                            </p>
                            <p className="truncate text-xs text-neutral-500">
                              {getCategoryLabel(item.category)}
                              {item.providerName
                                ? ` · ${item.providerName}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <p className="font-medium text-neutral-800">
                          {item.area || "—"}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {Number(item.durationMinutes) > 0
                            ? `${item.durationMinutes} min`
                            : "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <p className="font-semibold text-neutral-950">
                          {formatCurrency(item.price)}
                        </p>
                        {Number(item.securityDeposit) > 0 && (
                          <p className="text-[11px] text-neutral-400">
                            +{formatCurrency(item.securityDeposit)} dep.
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        {renderStatusBadge(item)}
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        {renderIconActions(item)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="space-y-3 md:hidden">
            {filteredServices.map((item) => (
              <article
                key={item._id}
                className="space-y-3.5 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-start gap-3">
                  {renderThumbnail(item)}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-semibold text-neutral-950">
                      {item.serviceName}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {getCategoryLabel(item.category)}
                    </p>
                    {renderStatusBadge(item)}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-neutral-100 bg-neutral-50/70 px-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Area
                    </p>
                    <p className="mt-0.5 truncate font-medium text-neutral-800">
                      {item.area || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Duration
                    </p>
                    <p className="mt-0.5 font-medium text-neutral-800">
                      {Number(item.durationMinutes) > 0
                        ? `${item.durationMinutes} min`
                        : "—"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Price
                    </p>
                    <p className="mt-0.5 font-semibold text-neutral-950">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Link
                    href={`/services/${encodeURIComponent(item._id)}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-50"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    View
                  </Link>

                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50/70 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100/80"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Edit Service Dialog */}
      {editTarget && form && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-service-title"
          onClick={closeEditModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xl"
          >
            {/* Sticky Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-6 py-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
                  Edit Service
                </p>
                <h2
                  id="edit-service-title"
                  className="mt-0.5 truncate text-lg font-bold tracking-tight text-neutral-950"
                >
                  {editTarget.serviceName}
                </h2>
              </div>

              <button
                type="button"
                disabled={isSaving}
                onClick={closeEditModal}
                aria-label="Close edit dialog"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Form */}
            <form
              id="edit-service-form"
              onSubmit={(e) => void handleSaveEdit(e)}
              className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="edit-service-name" className={LABEL_CLASS}>
                    Service Name
                  </label>
                  <input
                    id="edit-service-name"
                    type="text"
                    required
                    value={form.serviceName}
                    onChange={(e) => updateField("serviceName", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="edit-category" className={LABEL_CLASS}>
                    Category
                  </label>
                  <select
                    id="edit-category"
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    className={cn(INPUT_CLASS, "cursor-pointer")}
                  >
                    {categoryOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-status" className={LABEL_CLASS}>
                    Status
                  </label>
                  <select
                    id="edit-status"
                    value={form.status}
                    onChange={(e) =>
                      updateField("status", e.target.value as ServiceStatus)
                    }
                    className={cn(INPUT_CLASS, "cursor-pointer")}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-duration" className={LABEL_CLASS}>
                    Duration (minutes)
                  </label>
                  <input
                    id="edit-duration"
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={form.durationMinutes}
                    onChange={(e) =>
                      updateField("durationMinutes", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="edit-price" className={LABEL_CLASS}>
                      Price ($)
                    </label>
                    <input
                      id="edit-price"
                      type="number"
                      min={0}
                      step="0.01"
                      required
                      value={form.price}
                      onChange={(e) => updateField("price", e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-deposit" className={LABEL_CLASS}>
                      Deposit ($)
                    </label>
                    <input
                      id="edit-deposit"
                      type="number"
                      min={0}
                      step="0.01"
                      value={form.securityDeposit}
                      onChange={(e) =>
                        updateField("securityDeposit", e.target.value)
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-area" className={LABEL_CLASS}>
                    Area
                  </label>
                  <input
                    id="edit-area"
                    type="text"
                    value={form.area}
                    onChange={(e) => updateField("area", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="edit-address" className={LABEL_CLASS}>
                    Address
                  </label>
                  <input
                    id="edit-address"
                    type="text"
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Instant Book Toggle */}
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-100 bg-neutral-50/80 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-neutral-950">
                    Instant Book
                  </p>
                  <p className="text-xs text-neutral-500">
                    Highlight this service as eligible for instant booking.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={form.instantBook}
                  aria-label="Toggle instant book"
                  onClick={() => updateField("instantBook", !form.instantBook)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                    form.instantBook ? "bg-neutral-950" : "bg-neutral-200"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform",
                      form.instantBook ? "translate-x-5.5" : "translate-x-0.5"
                    )}
                  />
                </button>
              </div>

              {/* Overview & Media */}
              <div>
                <label htmlFor="edit-overview" className={LABEL_CLASS}>
                  Overview
                </label>
                <textarea
                  id="edit-overview"
                  rows={3}
                  value={form.overview}
                  onChange={(e) => updateField("overview", e.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>

              <div>
                <label htmlFor="edit-images" className={LABEL_CLASS}>
                  Image URLs (one per line)
                </label>
                <textarea
                  id="edit-images"
                  rows={3}
                  value={form.imagesText}
                  onChange={(e) => updateField("imagesText", e.target.value)}
                  placeholder="https://..."
                  className={cn(TEXTAREA_CLASS, "font-mono text-xs")}
                />
              </div>

              {/* Comma-separated Highlights */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-audience" className={LABEL_CLASS}>
                    Audience (comma-separated)
                  </label>
                  <input
                    id="edit-audience"
                    type="text"
                    value={form.audienceText}
                    onChange={(e) =>
                      updateField("audienceText", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="edit-facilities" className={LABEL_CLASS}>
                    Facilities (comma-separated)
                  </label>
                  <input
                    id="edit-facilities"
                    type="text"
                    value={form.facilitiesText}
                    onChange={(e) =>
                      updateField("facilitiesText", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="edit-perks" className={LABEL_CLASS}>
                    Booking Perks (comma-separated)
                  </label>
                  <input
                    id="edit-perks"
                    type="text"
                    value={form.perksText}
                    onChange={(e) => updateField("perksText", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="edit-awards" className={LABEL_CLASS}>
                    Awards (comma-separated)
                  </label>
                  <input
                    id="edit-awards"
                    type="text"
                    value={form.awardsText}
                    onChange={(e) => updateField("awardsText", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Provider Details */}
              <div className="border-t border-neutral-100 pt-4">
                <p className="mb-3 text-xs font-semibold text-neutral-950">
                  Provider Details
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit-provider-name"
                      className={LABEL_CLASS}
                    >
                      Provider Name
                    </label>
                    <input
                      id="edit-provider-name"
                      type="text"
                      value={form.providerName}
                      onChange={(e) =>
                        updateField("providerName", e.target.value)
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="edit-provider-email"
                      className={LABEL_CLASS}
                    >
                      Provider Email
                    </label>
                    <input
                      id="edit-provider-email"
                      type="email"
                      value={form.providerEmail}
                      onChange={(e) =>
                        updateField("providerEmail", e.target.value)
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="edit-provider-image"
                      className={LABEL_CLASS}
                    >
                      Provider Image URL
                    </label>
                    <input
                      id="edit-provider-image"
                      type="url"
                      value={form.providerImage}
                      onChange={(e) =>
                        updateField("providerImage", e.target.value)
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            </form>

            {/* Sticky Modal Footer */}
            <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-100 bg-neutral-50/70 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSaving}
                onClick={closeEditModal}
                className="h-10 cursor-pointer rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                form="edit-service-form"
                disabled={isSaving}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
              >
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isSaving ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Popup */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-service-title"
          onClick={() => {
            if (!isDeleting) setDeleteTarget(null);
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
                    id="delete-service-title"
                    className="text-lg font-bold tracking-tight text-neutral-950"
                  >
                    Delete Service?
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    This permanently removes the service from your catalog and
                    cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                aria-label="Close delete dialog"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50/70 p-3.5">
              {renderThumbnail(deleteTarget)}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-950">
                  {deleteTarget.serviceName}
                </p>
                <p className="truncate text-xs text-neutral-500">
                  {getCategoryLabel(deleteTarget.category)} ·{" "}
                  {formatCurrency(deleteTarget.price)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="h-11 cursor-pointer rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isDeleting ? "Deleting..." : "Yes, Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
