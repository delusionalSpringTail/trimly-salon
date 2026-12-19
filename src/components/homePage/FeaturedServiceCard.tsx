"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Image as ImageIcon,
  MapPin,
  Zap,
} from "lucide-react";
import type { Service } from "@/lib/action";

const CATEGORY_LABELS: Record<string, string> = {
  "spa-massage": "Spa & Massage",
  "haircut-styling": "Haircut & Styling",
  "hair-coloring": "Hair Coloring",
  "facial-skincare": "Facial & Skincare",
  "nails-manicure": "Nails & Manicure",
  "barbering-beard": "Barbering & Beard",
  "waxing-threading": "Waxing & Threading",
  "makeup-lashes": "Makeup & Lashes",
  "body-treatment": "Body Treatment",
  "wellness-recovery": "Wellness & Recovery",
};

function getCategoryLabel(category?: string): string {
  if (!category) return "Service";
  const key = category.trim().toLowerCase();
  if (CATEGORY_LABELS[key]) return CATEGORY_LABELS[key];

  return category.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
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

function formatPrice(amount?: number | null): string {
  if (
    amount === undefined ||
    amount === null ||
    !Number.isFinite(Number(amount))
  ) {
    return "—";
  }

  const numeric = Number(amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
  }).format(numeric);
}

export default function FeaturedServiceCard({ service }: { service: Service }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const firstImage = Array.isArray(service.images) ? service.images[0] : null;
  const imageUrl = getValidImageUrl(firstImage);
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;
  const duration = Number(service.durationMinutes);
  const deposit = Number(service.securityDeposit);

  return (
    <Link
      href={`/services/${encodeURIComponent(service._id)}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md"
    >
      {/* Cover Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
        {showImage && imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={service.serviceName}
            referrerPolicy="no-referrer"
            onError={() => setFailedUrl(imageUrl)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-neutral-400">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}

        {service.instantBook && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-neutral-900 shadow-xs backdrop-blur-xs">
            <Zap className="h-3 w-3 text-purple-600" />
            Instant book
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-5 lg:p-6">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-neutral-500">
            <span className="truncate">
              {getCategoryLabel(service.category)}
            </span>
            {Number.isFinite(duration) && duration > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-neutral-400" />
                {duration} min
              </span>
            )}
          </div>

          <h3 className="mt-2.5 line-clamp-1 text-lg font-semibold tracking-tight text-neutral-950">
            {service.serviceName}
          </h3>

          {service.overview && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-neutral-600">
              {service.overview}
            </p>
          )}

          {service.area && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
              <span className="truncate">{service.area}</span>
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
          <div>
            <p className="text-lg font-bold tracking-tight text-neutral-950">
              {formatPrice(service.price)}
            </p>
            {Number.isFinite(deposit) && deposit > 0 && (
              <p className="text-[11px] text-neutral-400">
                +{formatPrice(deposit)} deposit
              </p>
            )}
          </div>

          <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3.5 text-xs font-semibold text-neutral-900 transition-colors group-hover:border-neutral-950 group-hover:bg-neutral-950 group-hover:text-white">
            <span>View details</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
