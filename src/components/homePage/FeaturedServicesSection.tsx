import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AlertCircle, ArrowRight, Layers } from "lucide-react";
import { getServices, type Service } from "@/lib/action";
import FeaturedServiceCard from "./FeaturedServiceCard";

function getCreatedTimestamp(value?: string): number {
  if (!value) return 0;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? 0 : ms;
}

function FeaturedServicesSkeleton() {
  return (
    <div className="mt-12 grid animate-pulse grid-cols-1 gap-5 md:grid-cols-3 lg:gap-7">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white"
        >
          <div className="aspect-[16/10] w-full bg-neutral-200/70" />
          <div className="space-y-3 p-5 lg:p-6">
            <div className="flex justify-between">
              <div className="h-3 w-24 rounded bg-neutral-200/70" />
              <div className="h-3 w-12 rounded bg-neutral-200/60" />
            </div>
            <div className="h-5 w-4/5 rounded bg-neutral-200/80" />
            <div className="space-y-1.5">
              <div className="h-3.5 w-full rounded bg-neutral-200/60" />
              <div className="h-3.5 w-2/3 rounded bg-neutral-200/60" />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4">
              <div className="h-6 w-16 rounded bg-neutral-200/80" />
              <div className="h-9 w-28 rounded-full bg-neutral-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

async function FeaturedServicesContent() {
  await connection();

  let featured: Service[] = [];
  let error: string | null = null;

  try {
    const data = await getServices();
    const allServices = Array.isArray(data) ? data : [];

    featured = [...allServices]
      .filter((item) => !item.status || item.status === "active")
      .sort(
        (a, b) =>
          getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt)
      )
      .slice(0, 3);
  } catch (err) {
    error =
      err instanceof Error
        ? err.message
        : "Could not load featured services right now.";
  }

  if (error) {
    return (
      <div className="mt-12 flex flex-col items-center justify-center gap-3 rounded-3xl border border-neutral-200/80 bg-neutral-50/70 px-6 py-14 text-center">
        <AlertCircle className="h-6 w-6 text-neutral-400" />
        <div>
          <p className="text-sm font-semibold text-neutral-900">
            Featured services are temporarily unavailable
          </p>
          <p className="mt-1 text-xs text-neutral-500">{error}</p>
        </div>
        <Link
          href="/services"
          className="mt-1 inline-flex h-10 items-center gap-1.5 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          <span>Explore services</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (featured.length === 0) {
    return (
      <div className="mt-12 flex flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200/80 bg-neutral-50/70 px-6 py-14 text-center">
        <Layers className="h-6 w-6 text-neutral-400" />
        <p className="text-sm font-semibold text-neutral-900">
          No active services yet
        </p>
        <p className="text-xs text-neutral-500">
          Published services will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-7">
      {featured.map((service) => (
        <FeaturedServiceCard key={service._id} service={service} />
      ))}
    </div>
  );
}

export default function FeaturedServicesSection() {
  return (
    <section
      id="featured-services"
      aria-labelledby="featured-services-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-18 sm:px-6 sm:py-22 lg:px-10"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="featured-services-heading"
            className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl"
          >
            Featured services
          </h2>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-base">
            Explore three popular treatments ready to book right now.
          </p>
        </div>

        <Link
          href="/services"
          className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 text-sm font-semibold text-neutral-950 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
        >
          <span>View all services</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Suspense fallback={<FeaturedServicesSkeleton />}>
        <FeaturedServicesContent />
      </Suspense>
    </section>
  );
}
