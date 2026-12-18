"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Clock,
  DollarSign,
  MapPin,
  Building2,
  Circle,
  CheckCircle2,
  Plus,
  Link2,
  Image as ImageIcon,
  Zap,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import {
  createService,
  type ServicePayload,
  type ServiceStatus,
} from "@/lib/action";

const CATEGORIES = [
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

const DEFAULT_FACILITIES = [
  "Wheelchair accessible",
  "Parking available",
  "Near public transport",
  "Showers",
  "Lockers",
  "Bath towels",
  "Swimming pool",
  "Sauna",
  "Pet-friendly",
  "Free Wi-Fi",
];

const DEFAULT_AUDIENCE = [
  "Everyone",
  "Adults only",
  "Women only",
  "Men only",
  "Couples",
];

const DEFAULT_PERKS = [
  "Offers deals",
  "Accepts groups",
  "Free cancellation",
  "Same-day booking",
];

const DEFAULT_AWARDS = [
  "Best in Class",
  "Highly Recommended",
  "Top Rated",
  "Verified Studio",
];

const INITIAL_VALUES = {
  serviceName: "",
  category: "spa-massage",
  durationMinutes: "90",
  price: "120",
  securityDeposit: "0",
  area: "",
  address: "",
  instantBook: false,
  status: "active" as ServiceStatus,
  overview: "",
  images: ["", "", ""],
  audience: [] as string[],
  accessAndFacilities: [] as string[],
  bookingPerks: [] as string[],
  awards: [] as string[],
};

type FormValues = typeof INITIAL_VALUES;

const labelClass =
  "block text-[11px] font-semibold tracking-wider text-neutral-500 uppercase";
const inputClass =
  "h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm text-neutral-950 outline-none transition-all placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10";

function isValidUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

interface ChipGroupProps {
  label: string;
  defaults: string[];
  selected: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}

function ChipGroup({
  label,
  defaults,
  selected,
  placeholder,
  onChange,
}: ChipGroupProps) {
  const [custom, setCustom] = useState("");
  const [extras, setExtras] = useState<string[]>([]);

  const options = Array.from(new Set([...defaults, ...selected, ...extras]));

  const toggle = (item: string) => {
    onChange(
      selected.includes(item)
        ? selected.filter((v) => v !== item)
        : [...selected, item],
    );
  };

  const addCustom = () => {
    const trimmed = custom.trim();
    if (!trimmed) return;
    const match = options.find(
      (o) => o.toLowerCase() === trimmed.toLowerCase(),
    );
    if (match) {
      if (!selected.includes(match)) onChange([...selected, match]);
    } else {
      setExtras((prev) => [...prev, trimmed]);
      onChange([...selected, trimmed]);
    }
    setCustom("");
  };

  return (
    <div className="space-y-2.5">
      <span className={labelClass}>{label}</span>

      <div className="flex flex-wrap gap-2">
        {options.map((item) => {
          const active = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggle(item)}
              aria-pressed={active}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all sm:text-sm",
                active
                  ? "border-neutral-950 bg-neutral-950 text-white"
                  : "border-neutral-200 bg-neutral-50/70 text-neutral-700 hover:bg-neutral-100",
              )}
            >
              {active ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-neutral-400" />
              )}
              <span>{item}</span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder={placeholder}
          className="h-10 flex-1 rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white"
        />
        <button
          type="button"
          onClick={addCustom}
          disabled={!custom.trim()}
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-800 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>
    </div>
  );
}

export function ServiceForm() {
  const router = useRouter();
  const { data: session } = useSession();

  const [form, setForm] = useState<FormValues>(INITIAL_VALUES);
  const [resetKey, setResetKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNavigating, startTransition] = useTransition();

  const isBusy = isSubmitting || isNavigating;

  useEffect(() => {
    router.prefetch("/dashboard/admin/services");
  }, [router]);

  const resetForm = () => {
    setForm(INITIAL_VALUES);
    setResetKey((prev) => prev + 1);
  };

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateImage = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.images];
      next[index] = value;
      return { ...prev, images: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const cleanedImages = form.images.map((url) => url.trim()).filter(Boolean);

    if (form.serviceName.trim().length < 3) {
      toast.error("Service name must be at least 3 characters.");
      return;
    }
    if (!form.area.trim() || !form.address.trim()) {
      toast.error("Area and street address are required.");
      return;
    }
    if (cleanedImages.length === 0 || !cleanedImages.every(isValidUrl)) {
      toast.error("Add at least one valid http(s) image link.");
      return;
    }
    if (form.overview.trim().length < 20) {
      toast.error("Overview must be at least 20 characters.");
      return;
    }

    const payload: ServicePayload = {
      serviceName: form.serviceName.trim(),
      category: form.category,
      durationMinutes: Math.max(
        5,
        Math.round(Number(form.durationMinutes) || 0),
      ),
      price: Math.max(0, Math.round(Number(form.price) || 0)),
      securityDeposit: Math.max(
        0,
        Math.round(Number(form.securityDeposit) || 0),
      ),
      area: form.area.trim(),
      address: form.address.trim(),
      instantBook: form.instantBook,
      status: form.status,
      images: cleanedImages,
      audience: form.audience,
      accessAndFacilities: form.accessAndFacilities,
      bookingPerks: form.bookingPerks,
      awards: form.awards,
      overview: form.overview.trim(),
      providerEmail: session?.user?.email ?? "",
      providerName: session?.user?.name ?? "",
      providerImage: session?.user?.image ?? "",
      createdAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    try {
      await createService(payload);
      toast.success("Service created successfully!");

      resetForm();

      startTransition(() => {
        router.push("/dashboard/admin/services");
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create service.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
          Add New Service
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Enter service details, 3 image links, and highlights to publish.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:p-8"
      >
        {/* Service Name */}
        <div className="space-y-1.5">
          <label htmlFor="serviceName" className={labelClass}>
            Service Name *
          </label>
          <input
            id="serviceName"
            type="text"
            required
            value={form.serviceName}
            onChange={(e) => update("serviceName", e.target.value)}
            placeholder="e.g. Spa Circuit & Deep Tissue Massage"
            className={inputClass}
          />
        </div>

        {/* Category & Duration */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="category" className={labelClass}>
              Category *
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              className={cn(inputClass, "cursor-pointer")}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="durationMinutes" className={labelClass}>
              Duration (Minutes) *
            </label>
            <div className="relative">
              <Clock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="durationMinutes"
                type="number"
                min={5}
                required
                value={form.durationMinutes}
                onChange={(e) => update("durationMinutes", e.target.value)}
                className={cn(inputClass, "pl-10")}
              />
            </div>
          </div>
        </div>

        {/* Price & Deposit */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="price" className={labelClass}>
              Price ($) *
            </label>
            <div className="relative">
              <DollarSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="price"
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                className={cn(inputClass, "pl-10")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="securityDeposit" className={labelClass}>
              Security Deposit ($)
            </label>
            <div className="relative">
              <DollarSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="securityDeposit"
                type="number"
                min={0}
                value={form.securityDeposit}
                onChange={(e) => update("securityDeposit", e.target.value)}
                className={cn(inputClass, "pl-10")}
              />
            </div>
          </div>
        </div>

        {/* Area & Address */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="area" className={labelClass}>
              Area / Neighborhood *
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="area"
                type="text"
                required
                value={form.area}
                onChange={(e) => update("area", e.target.value)}
                placeholder="e.g. Downtown Los Angeles"
                className={cn(inputClass, "pl-10")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="address" className={labelClass}>
              Full Street Address *
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="address"
                type="text"
                required
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                placeholder="e.g. Road : 12, Suite : 100"
                className={cn(inputClass, "pl-10")}
              />
            </div>
          </div>
        </div>

        {/* Instant Book & Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            role="switch"
            aria-checked={form.instantBook}
            onClick={() => update("instantBook", !form.instantBook)}
            className="flex h-11 cursor-pointer items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 transition-colors hover:bg-neutral-100/70"
          >
            <span className="inline-flex items-center gap-2 text-sm font-medium text-neutral-800">
              <Zap className="h-4 w-4 text-neutral-500" />
              Instant Book
            </span>
            <span
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors",
                form.instantBook ? "bg-neutral-950" : "bg-neutral-300",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform",
                  form.instantBook && "translate-x-4",
                )}
              />
            </span>
          </button>

          <select
            aria-label="Service status"
            value={form.status}
            onChange={(e) => update("status", e.target.value as ServiceStatus)}
            className={cn(inputClass, "cursor-pointer")}
          >
            <option value="active">Status: Active</option>
            <option value="draft">Status: Draft</option>
            <option value="inactive">Status: Inactive</option>
          </select>
        </div>

        {/* 3 Image URL Links */}
        <div className="space-y-3 border-t border-neutral-100 pt-5">
          <span className={labelClass}>Service Images (3 Links) *</span>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {form.images.map((url, idx) => {
              const trimmed = url.trim();
              return (
                <div key={idx} className="space-y-2">
                  <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100/70">
                    {isValidUrl(trimmed) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={trimmed}
                        alt={`Preview ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-neutral-400" />
                    )}
                  </div>
                  <div className="relative">
                    <Link2 className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="url"
                      required={idx === 0}
                      value={url}
                      onChange={(e) => updateImage(idx, e.target.value)}
                      placeholder={`Image link ${idx + 1}${idx === 0 ? " (cover)" : ""}`}
                      className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-3 pl-8 text-xs outline-none placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chip Selectors */}
        <div
          key={resetKey}
          className="space-y-5 border-t border-neutral-100 pt-5"
        >
          <ChipGroup
            label="Access & Facilities"
            defaults={DEFAULT_FACILITIES}
            selected={form.accessAndFacilities}
            placeholder="Add custom facility..."
            onChange={(next) => update("accessAndFacilities", next)}
          />
          <ChipGroup
            label="Audience"
            defaults={DEFAULT_AUDIENCE}
            selected={form.audience}
            placeholder="Add custom audience..."
            onChange={(next) => update("audience", next)}
          />
          <ChipGroup
            label="Booking Perks"
            defaults={DEFAULT_PERKS}
            selected={form.bookingPerks}
            placeholder="Add custom perk..."
            onChange={(next) => update("bookingPerks", next)}
          />
          <ChipGroup
            label="Awards"
            defaults={DEFAULT_AWARDS}
            selected={form.awards}
            placeholder="Add custom award..."
            onChange={(next) => update("awards", next)}
          />
        </div>

        {/* Overview */}
        <div className="space-y-1.5 border-t border-neutral-100 pt-5">
          <label htmlFor="overview" className={labelClass}>
            Service Overview *
          </label>
          <textarea
            id="overview"
            rows={4}
            required
            value={form.overview}
            onChange={(e) => update("overview", e.target.value)}
            placeholder="Describe the treatment, amenities, and what's included..."
            className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 p-3.5 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2.5 border-t border-neutral-100 pt-5">
          <button
            type="button"
            disabled={isBusy}
            onClick={resetForm}
            className="h-11 cursor-pointer rounded-full border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
          >
            Reset
          </button>

          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {isSubmitting
                ? "Creating..."
                : isNavigating
                  ? "Redirecting..."
                  : "Create service"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
