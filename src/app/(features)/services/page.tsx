import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getServices, type Service } from "@/lib/action";
import ServicesBrowser from "../_components/services-browser";
import ServicesSkeleton from "../_components/services-skeleton";
import type { PriceSort } from "../_components/service-utils";

export const metadata: Metadata = {
  title: "Explore Services — Trimly",
  description:
    "Browse and filter self-care, salon, and spa services on Trimly.",
};

type SearchParamsPromise = Promise<
  Record<string, string | string[] | undefined>
>;

function getStringParam(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

async function ServicesContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const resolved = await searchParams;

  const initialSearch = getStringParam(resolved.search);
  const initialCategory = getStringParam(resolved.category);
  const initialServiceName = getStringParam(resolved.serviceName);
  const initialAddress = getStringParam(resolved.address);

  const rawStatus = getStringParam(resolved.status);
  const initialStatus =
    rawStatus === "active" || rawStatus === "draft" || rawStatus === "inactive"
      ? rawStatus
      : "";

  const rawSort = getStringParam(resolved.sort);
  const initialSort: PriceSort =
    rawSort === "price-asc" || rawSort === "price-desc" ? rawSort : "default";

  // Build backend query string from URL params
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

  let services: Service[] = [];
  let error: string | null = null;

  try {
    const data = await getServices(params.toString());
    const list = Array.isArray(data) ? data : [];

    if (initialSort === "price-asc") {
      services = [...list].sort(
        (a, b) => (Number(a.price) || 0) - (Number(b.price) || 0),
      );
    } else if (initialSort === "price-desc") {
      services = [...list].sort(
        (a, b) => (Number(b.price) || 0) - (Number(a.price) || 0),
      );
    } else {
      services = list;
    }
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not load services.";
  }

  const hasExtraParams = Boolean(
    initialServiceName.trim() || initialAddress.trim(),
  );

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
      {/* Header: Back to Home Arrow + Trimly Logo */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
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
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Explore Services
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Search and filter available salon, spa, and self-care services.
          </p>
        </div>

        <Suspense fallback={<ServicesSkeleton />}>
          <ServicesContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
