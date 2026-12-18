"use client";

import { useState } from "react";
import Link from "next/link";
import { Image as ImageIcon, Zap } from "lucide-react";
import type { Service } from "@/lib/action";
import { cn } from "@/lib/utils";
import {
  formatPrice,
  getCategoryLabel,
  getStatusMeta,
  getValidImageUrl,
} from "./service-utils";

export default function ServiceCard({ service }: { service: Service }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const coverUrl = getValidImageUrl(service.images);
  const showImage = Boolean(coverUrl) && failedUrl !== coverUrl;
  const statusMeta = getStatusMeta(service.status);
  const location = service.area?.trim() || service.address?.trim() || "";
  const categoryLabel = getCategoryLabel(service.category);

  return (
    <Link
      href={`/services/${service._id}`}
      className="group block focus:outline-none"
    >
      <article className="flex flex-col">
        {/* Image Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-neutral-200/70 bg-neutral-100">
          {showImage && coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt={service.serviceName}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setFailedUrl(coverUrl)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-neutral-400">
              <ImageIcon className="h-8 w-8" />
            </div>
          )}

          {/* Top-Left Status Pill */}
          {statusMeta && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-neutral-900 shadow-xs backdrop-blur-sm">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)}
              />
              {statusMeta.label}
            </span>
          )}

          {/* Top-Right Instant Book Pill (only when true in DB) */}
          {service.instantBook && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-neutral-950/90 px-2.5 py-1 text-xs font-medium text-white shadow-xs backdrop-blur-sm">
              <Zap className="h-3 w-3" />
              Instant
            </span>
          )}
        </div>

        {/* Text Details */}
        <div className="mt-3 space-y-0.5 px-0.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[15px] font-semibold tracking-tight text-neutral-950 group-hover:underline group-hover:underline-offset-4">
              {service.serviceName}
            </h3>
            <span className="shrink-0 text-[15px] font-semibold text-neutral-950">
              {formatPrice(service.price)}
            </span>
          </div>

          {location && (
            <p className="truncate text-sm text-neutral-500">{location}</p>
          )}

          <p className="truncate text-sm text-neutral-500">
            {categoryLabel}
            {Number(service.durationMinutes) > 0
              ? ` · ${service.durationMinutes} min`
              : ""}
          </p>
        </div>
      </article>
    </Link>
  );
}
