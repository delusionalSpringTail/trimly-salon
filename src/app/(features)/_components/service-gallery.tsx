"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

function filterValidImages(images?: string[]): string[] {
  if (!Array.isArray(images)) return [];
  const valid: string[] = [];

  for (const raw of images) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        valid.push(trimmed);
      }
    } catch {
      continue;
    }
  }

  return valid;
}

export default function ServiceGallery({
  images,
  serviceName,
}: {
  images?: string[];
  serviceName: string;
}) {
  const validImages = useMemo(() => filterValidImages(images), [images]);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleImages = validImages.filter((url) => !failedUrls[url]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleImages.length,
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleImages.length) % visibleImages.length,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, visibleImages.length]);

  const markFailed = (url: string) => {
    setFailedUrls((prev) => ({ ...prev, [url]: true }));
  };

  if (visibleImages.length === 0) {
    return (
      <div className="flex aspect-[16/9] max-h-[420px] w-full flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200/80 bg-neutral-100/80 text-neutral-400">
        <ImageIcon className="h-10 w-10" />
        <p className="text-sm font-medium">No photos available</p>
      </div>
    );
  }

  const count = visibleImages.length;

  return (
    <>
      <div
        className={cn(
          "grid gap-3 overflow-hidden rounded-3xl",
          count === 1 && "grid-cols-1",
          count === 2 && "grid-cols-1 md:grid-cols-2",
          count >= 3 &&
            "grid-cols-1 md:h-[440px] md:grid-cols-3 md:grid-rows-2",
        )}
      >
        {visibleImages.slice(0, 3).map((url, idx) => {
          const isPrimary = idx === 0;
          return (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              aria-label={`View photo ${idx + 1} of ${serviceName}`}
              className={cn(
                "group relative w-full cursor-pointer overflow-hidden rounded-2xl border border-neutral-200/70 bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-950/20",
                count === 1 && "aspect-[16/9] max-h-[460px]",
                count === 2 && "aspect-[4/3] md:aspect-auto md:h-[400px]",
                count >= 3 &&
                  isPrimary &&
                  "aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto md:h-full",
                count >= 3 && !isPrimary && "hidden md:block md:h-full",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${serviceName} — photo ${idx + 1}`}
                referrerPolicy="no-referrer"
                onError={() => markFailed(url)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              {isPrimary && count > 1 && (
                <span className="absolute right-3 bottom-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-neutral-900 shadow-xs backdrop-blur-sm md:hidden">
                  1 / {count}
                </span>
              )}
            </button>
          );
        })}

        {/* Mobile Thumbnail Strip for 3+ photos */}
        {count >= 3 && (
          <div className="grid grid-cols-2 gap-3 md:hidden">
            {visibleImages.slice(1, 3).map((url, offset) => {
              const idx = offset + 1;
              return (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${serviceName}`}
                  className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-neutral-200/70 bg-neutral-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`${serviceName} — photo ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(url)}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && visibleImages[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Service image viewer"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close viewer"
            className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {visibleImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + visibleImages.length) %
                      visibleImages.length,
                  );
                }}
                aria-label="Previous photo"
                className="absolute left-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % visibleImages.length);
                }}
                aria-label="Next photo"
                className="absolute right-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[85vh] max-w-5xl overflow-hidden rounded-2xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={visibleImages[lightboxIndex]}
              alt={`${serviceName} — photo ${lightboxIndex + 1}`}
              referrerPolicy="no-referrer"
              className="max-h-[85vh] w-auto object-contain"
            />
            <span className="absolute right-3 bottom-3 rounded-full bg-neutral-950/75 px-3 py-1 text-xs font-medium text-white">
              {lightboxIndex + 1} / {visibleImages.length}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
