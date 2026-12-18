"use client";

import React, {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  X,
  ChevronDown,
  ArrowUpDown,
  Loader2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import type { Service } from "@/lib/action";
import { cn } from "@/lib/utils";
import ServiceCard from "./service-card";
import {
  SERVICE_CATEGORIES,
  STATUS_OPTIONS,
  type PriceSort,
} from "./service-utils";

interface ServicesBrowserProps {
  services: Service[];
  error: string | null;
  initialSearch: string;
  initialCategory: string;
  initialStatus: string;
  initialSort: PriceSort;
  hasExtraParams: boolean;
}

interface FilterState {
  category: string;
  status: string;
  sort: PriceSort;
}

export default function ServicesBrowser({
  services,
  error,
  initialSearch,
  initialCategory,
  initialStatus,
  initialSort,
  hasExtraParams,
}: ServicesBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Track only local typing draft; null falls back directly to URL's initialSearch
  const [draftSearch, setDraftSearch] = useState<string | null>(null);
  if (draftSearch !== null && draftSearch === initialSearch) {
    setDraftSearch(null);
  }
  const searchValue = draftSearch ?? initialSearch;

  // Instant dropdown feedback while the server re-fetches for the new URL
  const [optimisticFilters, setOptimisticFilters] = useOptimistic<FilterState>({
    category: initialCategory,
    status: initialStatus,
    sort: initialSort,
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const clearPendingSearch = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  };

  const updateUrl = (overrides: {
    search?: string;
    category?: string;
    status?: string;
    sort?: PriceSort;
  }) => {
    const params = new URLSearchParams(searchParams.toString());

    const nextSearch = (overrides.search ?? searchValue).trim();
    const nextCategory = overrides.category ?? optimisticFilters.category;
    const nextStatus = overrides.status ?? optimisticFilters.status;
    const nextSort = overrides.sort ?? optimisticFilters.sort;

    if (nextSearch) params.set("search", nextSearch);
    else params.delete("search");

    if (nextCategory) params.set("category", nextCategory);
    else params.delete("category");

    if (nextStatus) params.set("status", nextStatus);
    else params.delete("status");

    if (nextSort !== "default") params.set("sort", nextSort);
    else params.delete("sort");

    const currentQs = searchParams.toString();
    const nextQs = params.toString();
    const nextUrl = nextQs ? `${pathname}?${nextQs}` : pathname;

    startTransition(() => {
      setOptimisticFilters({
        category: nextCategory,
        status: nextStatus,
        sort: nextSort,
      });

      if (nextQs === currentQs) {
        router.refresh();
      } else {
        router.replace(nextUrl, { scroll: false });
      }
    });
  };

  const handleSearchChange = (value: string) => {
    setDraftSearch(value);
    clearPendingSearch();
    debounceRef.current = setTimeout(() => {
      updateUrl({ search: value });
    }, 300);
  };

  const handleSearchClear = () => {
    clearPendingSearch();
    setDraftSearch("");
    updateUrl({ search: "" });
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearPendingSearch();
    updateUrl({ search: searchValue });
  };

  const handleCategoryChange = (value: string) => {
    clearPendingSearch();
    updateUrl({ search: searchValue, category: value });
  };

  const handleStatusChange = (value: string) => {
    clearPendingSearch();
    updateUrl({ search: searchValue, status: value });
  };

  const handleSortChange = (value: PriceSort) => {
    clearPendingSearch();
    updateUrl({ search: searchValue, sort: value });
  };

  const handleResetAll = () => {
    clearPendingSearch();
    setDraftSearch("");
    startTransition(() => {
      setOptimisticFilters({ category: "", status: "", sort: "default" });
      router.replace(pathname, { scroll: false });
    });
  };

  const hasActiveFilters = Boolean(
    searchValue.trim() ||
    optimisticFilters.category ||
    optimisticFilters.status ||
    optimisticFilters.sort !== "default" ||
    hasExtraParams,
  );

  return (
    <div className="space-y-6">
      {/* Search, Filters & Price Sort Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200/80 bg-white p-3.5 shadow-2xs md:grid-cols-12"
      >
        {/* Search */}
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search name, category, address, or status..."
            aria-label="Search services"
            className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-9 pl-10 text-sm text-neutral-950 transition-all outline-none placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
          />
          {searchValue && (
            <button
              type="button"
              onClick={handleSearchClear}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="relative md:col-span-3">
          <select
            value={optimisticFilters.category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-neutral-200 bg-neutral-50/60 pr-9 pl-3.5 text-sm font-medium text-neutral-800 transition-all outline-none focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
          >
            <option value="">All categories</option>
            {SERVICE_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
        </div>

        {/* Status Filter */}
        <div className="relative md:col-span-2">
          <select
            value={optimisticFilters.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            aria-label="Filter by status"
            className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-neutral-200 bg-neutral-50/60 pr-9 pl-3.5 text-sm font-medium text-neutral-800 transition-all outline-none focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
        </div>

        {/* Price Sort */}
        <div className="relative md:col-span-2">
          <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
          <select
            value={optimisticFilters.sort}
            onChange={(e) => handleSortChange(e.target.value as PriceSort)}
            aria-label="Sort by price"
            className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-neutral-200 bg-neutral-50/60 pr-8 pl-8 text-sm font-medium text-neutral-800 transition-all outline-none focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
          >
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
        </div>
      </form>

      {/* Results Count + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-neutral-500" />
              <span>Updating results...</span>
            </>
          ) : (
            <span>
              Showing{" "}
              <strong className="font-semibold text-neutral-950">
                {services.length}
              </strong>{" "}
              {services.length === 1 ? "service" : "services"}
            </span>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950"
          >
            <RotateCcw className="h-3 w-3" />
            Clear filters
          </button>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-12 text-center">
          <AlertCircle className="h-7 w-7 text-red-500" />
          <div>
            <p className="text-sm font-semibold text-neutral-950">
              Failed to load services
            </p>
            <p className="mt-1 text-xs text-neutral-600">{error}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              startTransition(() => {
                router.refresh();
              })
            }
            className="mt-1 cursor-pointer rounded-full bg-neutral-950 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!error && !isPending && services.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-neutral-200/80 bg-white px-6 py-16 text-center shadow-2xs">
          <Search className="h-7 w-7 text-neutral-400" />
          <div>
            <p className="text-base font-semibold text-neutral-950">
              No services found
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              {hasActiveFilters
                ? "Try adjusting your search or clearing your active filters."
                : "No services have been published yet."}
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetAll}
              className="mt-1 cursor-pointer rounded-full bg-neutral-950 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Card Grid */}
      {!error && services.length > 0 && (
        <div
          className={cn(
            "grid grid-cols-1 gap-x-5 gap-y-8 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
            isPending && "pointer-events-none opacity-60",
          )}
        >
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}
