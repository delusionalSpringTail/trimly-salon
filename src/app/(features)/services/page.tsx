import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { getServices, type Service } from "@/lib/action";
import ServicesBrowser from "../_components/services-browser";
import type { PriceSort } from "../_components/service-utils";

export const metadata: Metadata = {
  title: "Explore Services — Trimly",
  description:
    "Browse, filter, and book beauty and grooming services on Trimly.",
};

type SearchParamsPromise = Promise<
  Record<string, string | string[] | undefined>
>;

function getParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parseSort(value: string): PriceSort {
  if (value === "price-asc" || value === "price-desc") {
    return value;
  }
  return "default";
}

function ServicesSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Filter Bar Skeleton */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200/80 bg-white p-3.5 md:grid-cols-12">
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-5" />
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-3" />
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-2" />
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-2" />
      </div>

      {/* Results Count Skeleton */}
      <div className="h-4 w-36 rounded bg-neutral-200/70" />

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/3] w-full rounded-2xl bg-neutral-200/70" />
            <div className="space-y-2 px-0.5">
              <div className="h-4 w-3/4 rounded bg-neutral-200/80" />
              <div className="h-3.5 w-1/2 rounded bg-neutral-200/60" />
              <div className="h-4 w-1/3 rounded bg-neutral-200/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

async function ServicesContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  // Must stay inside <Suspense> and outside try/catch so Next.js renders at request time
  await connection();
  const resolvedParams = await searchParams;

  const initialSearch = getParam(resolvedParams.search);
  const initialCategory = getParam(resolvedParams.category);
  const initialStatus = getParam(resolvedParams.status);
  const initialServiceName = getParam(resolvedParams.serviceName);
  const initialAddress = getParam(resolvedParams.address);
  const initialSort = parseSort(getParam(resolvedParams.sort));

  const params = new URLSearchParams();
  if (initialSearch.trim()) params.set("search", initialSearch.trim());
  if (initialCategory) params.set("category", initialCategory);
  if (initialStatus) params.set("status", initialStatus);
  if (initialServiceName.trim()) {
    params.set("serviceName", initialServiceName.trim());
  }
  if (initialAddress.trim()) {
    params.set("address", initialAddress.trim());
  }
  if (initialSort !== "default") params.set("sort", initialSort);

  const hasExtraParams = Boolean(
    initialServiceName.trim() || initialAddress.trim(),
  );

  let services: Service[] = [];
  let error: string | null = null;

  try {
    const data = await getServices(params.toString());
    services = Array.isArray(data) ? data : [];
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not load services.";
  }

  return (
    <ServicesBrowser
      services={services}
      error={error}
      initialSearch={initialSearch}
      initialCategory={initialCategory}
      initialStatus={initialStatus}
      initialSort={initialSort}
      hasExtraParams={hasExtraParams}
    />
  );
}

export default function ServicesPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50/35 via-purple-50/15 to-neutral-50">
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="Back to home"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>

          <span className="h-5 w-px bg-neutral-200" aria-hidden="true" />

          <Link
            href="/"
            className="font-logo text-[28px] leading-none font-bold tracking-tight text-neutral-950 transition-opacity hover:opacity-80 sm:text-[32px]"
          >
            Trimly
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Explore Services
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Search, filter, and sort available services by price.
          </p>
        </div>

        <Suspense fallback={<ServicesSkeleton />}>
          <ServicesContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
