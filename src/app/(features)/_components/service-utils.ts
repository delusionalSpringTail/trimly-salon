import type { ServiceStatus } from "@/lib/action";

export type PriceSort = "default" | "price-asc" | "price-desc";

export const SERVICE_CATEGORIES = [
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
] as const;

export const STATUS_OPTIONS: { value: ServiceStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
  { value: "inactive", label: "Inactive" },
];

const CATEGORY_LABEL_MAP = new Map<string, string>(
  SERVICE_CATEGORIES.map((cat) => [cat.value, cat.label]),
);

export const STATUS_META: Record<
  ServiceStatus,
  { label: string; dotClass: string }
> = {
  active: { label: "Active", dotClass: "bg-emerald-500" },
  draft: { label: "Draft", dotClass: "bg-amber-500" },
  inactive: { label: "Inactive", dotClass: "bg-red-500" },
};

export function getCategoryLabel(category?: string): string {
  if (!category) return "Uncategorized";
  const mapped = CATEGORY_LABEL_MAP.get(category);
  if (mapped) return mapped;

  return category
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getStatusMeta(status?: string) {
  if (status === "active" || status === "draft" || status === "inactive") {
    return STATUS_META[status];
  }
  return null;
}

export function getValidImageUrl(images?: string[]): string | null {
  if (!Array.isArray(images)) return null;

  for (const raw of images) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return trimmed;
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function formatPrice(price?: number): string {
  const numeric = Number(price);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(safeValue) ? 0 : 2,
  }).format(safeValue);
}
