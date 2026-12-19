import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Gift,
  MapPin,
  Search,
  AlertCircle,
  Users,
  Zap,
} from "lucide-react";
import { getServiceById, type Service } from "@/lib/action";
import { cn } from "@/lib/utils";
import ServiceGallery from "../../_components/service-gallery";
import ServiceBookingCard from "../../_components/service-booking-card";
import ServiceDetailsSkeleton from "../../_components/service-details-skeleton";
import {
  getCategoryLabel,
  getStatusMeta,
} from "../../_components/service-utils";

export const metadata: Metadata = {
  title: "Service Details — Trimly",
  description: "View full details and book this service on Trimly.",
};

type ParamsPromise = Promise<{ id: string }>;

function formatListedDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function TagSection({
  title,
  items,
  icon: Icon,
  chipClass,
}: {
  title: string;
  items?: string[];
  icon: React.ComponentType<{ className?: string }>;
  chipClass?: string;
}) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <section className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:p-7">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
          <Icon className="h-4.5 w-4.5" />
        </span>
        <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
          {title}
        </h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-neutral-50/80 px-3.5 py-1.5 text-sm font-medium text-neutral-800",
              chipClass
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </span>
        ))}
      </div>
    </section>
  );
}

async function ServiceDetailsContent({ params }: { params: ParamsPromise }) {
  const { id } = await params;

  let service: Service | null = null;
  let error: string | null = null;

  try {
    service = await getServiceById(id);
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Could not load service details.";
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-200/80 bg-red-50/60 px-6 py-16 text-center">
        <AlertCircle className="h-8 w-8 text-red-500" />
        <div>
          <h1 className="text-lg font-semibold text-neutral-950">
            Unable to load service
          </h1>
          <p className="mt-1 text-sm text-neutral-600">{error}</p>
        </div>
        <Link
          href="/services"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Back to services
        </Link>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-neutral-200/80 bg-white px-6 py-20 text-center shadow-2xs">
        <Search className="h-8 w-8 text-neutral-400" />
        <div>
          <h1 className="text-xl font-semibold text-neutral-950">
            Service not found
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            This service may have been removed or the link is invalid.
          </p>
        </div>
        <Link
          href="/services"
          className="mt-2 inline-flex h-10 items-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Explore all services
        </Link>
      </div>
    );
  }

  const categoryLabel = getCategoryLabel(service.category);
  const statusMeta = getStatusMeta(service.status);
  const listedDate = formatListedDate(service.createdAt);
  const providerName = service.providerName?.trim() || "Trimly Provider";
  const providerInitial = providerName.charAt(0).toUpperCase();

  return (
    <div className="space-y-7">
      {/* Service Title & Meta */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-neutral-200/90 bg-white px-3 py-1 text-xs font-semibold text-neutral-800 shadow-2xs">
            {categoryLabel}
          </span>

          {statusMeta && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/90 bg-white px-3 py-1 text-xs font-semibold text-neutral-800 shadow-2xs">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)}
              />
              {statusMeta.label}
            </span>
          )}

          {service.instantBook && (
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-3 py-1 text-xs font-semibold text-white">
              <Zap className="h-3 w-3" />
              Instant Book
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl lg:text-4xl">
          {service.serviceName}
        </h1>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
          {service.area && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-neutral-400" />
              <span>{service.area}</span>
            </span>
          )}

          {service.address && (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-neutral-400" />
              <span>{service.address}</span>
            </span>
          )}

          {Number(service.durationMinutes) > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-neutral-400" />
              <span>{service.durationMinutes} minutes</span>
            </span>
          )}
        </div>
      </div>

      {/* Responsive Image Gallery */}
      <ServiceGallery
        images={service.images}
        serviceName={service.serviceName}
      />

      {/* Main Content + Sticky Booking Sidebar */}
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Left Details Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Overview */}
          {service.overview && (
            <section className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:p-7">
              <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
                About this service
              </h2>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-neutral-600 sm:text-[15px]">
                {service.overview}
              </p>
            </section>
          )}

          {/* Facilities, Audience, Perks & Awards (only rendered if present) */}
          <TagSection
            title="Access & Facilities"
            items={service.accessAndFacilities}
            icon={Building2}
          />

          <TagSection
            title="Audience"
            items={service.audience}
            icon={Users}
          />

          <TagSection
            title="Booking Perks"
            items={service.bookingPerks}
            icon={Gift}
            chipClass="border-fuchsia-200/70 bg-fuchsia-50/60"
          />

          <TagSection
            title="Awards & Recognition"
            items={service.awards}
            icon={Award}
            chipClass="border-purple-200/70 bg-purple-50/60"
          />

          {/* Provider Card */}
          {(service.providerName ||
            service.providerEmail ||
            listedDate) && (
            <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-7">
              <div className="flex min-w-0 items-center gap-4">
                {service.providerImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.providerImage}
                    alt={providerName}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-full border border-neutral-200 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-lg font-bold text-white">
                    {providerInitial}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
                    Provided by
                  </p>
                  <p className="truncate text-base font-semibold text-neutral-950">
                    {providerName}
                  </p>
                  {service.providerEmail && (
                    <p className="truncate text-sm text-neutral-500">
                      {service.providerEmail}
                    </p>
                  )}
                </div>
              </div>

              {listedDate && (
                <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200/80 bg-neutral-50 px-3.5 py-1.5 text-xs font-medium text-neutral-600">
                  <CalendarDays className="h-3.5 w-3.5 text-neutral-400" />
                  <span>Listed {listedDate}</span>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Booking Column */}
        <aside className="lg:col-span-4">
          <ServiceBookingCard service={service} />
        </aside>
      </div>
    </div>
  );
}

export default function ServiceDetailsPage({
  params,
}: {
  params: ParamsPromise;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50/35 via-purple-50/15 to-neutral-50">
      {/* Header: Back to Home Arrow + Trimly Logo */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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

          <Link
            href="/services"
            className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950"
          >
            All services
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<ServiceDetailsSkeleton />}>
          <ServiceDetailsContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
