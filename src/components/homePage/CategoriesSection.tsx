import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  ArrowUpRight,
  Brush,
  Droplets,
  Feather,
  Flower2,
  Gem,
  HeartPulse,
  Leaf,
  Palette,
  Scissors,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { getServices } from "@/lib/action";
import { cn } from "@/lib/utils";

interface CategoryItem {
  slug: string;
  label: string;
  tagline: string;
  icon: LucideIcon;
  iconClass: string;
  hoverBorderClass: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    slug: "spa-massage",
    label: "Spa & Massage",
    tagline: "Full body & relaxation",
    icon: Flower2,
    iconClass: "bg-fuchsia-50 text-fuchsia-700",
    hoverBorderClass: "hover:border-fuchsia-200",
  },
  {
    slug: "haircut-styling",
    label: "Haircut & Styling",
    tagline: "Cuts, wash & blowout",
    icon: Scissors,
    iconClass: "bg-purple-50 text-purple-700",
    hoverBorderClass: "hover:border-purple-200",
  },
  {
    slug: "hair-coloring",
    label: "Hair Coloring",
    tagline: "Balayage, gloss & tint",
    icon: Palette,
    iconClass: "bg-rose-50 text-rose-700",
    hoverBorderClass: "hover:border-rose-200",
  },
  {
    slug: "facial-skincare",
    label: "Facial & Skincare",
    tagline: "Deep cleanse & glow",
    icon: Droplets,
    iconClass: "bg-sky-50 text-sky-700",
    hoverBorderClass: "hover:border-sky-200",
  },
  {
    slug: "nails-manicure",
    label: "Nails & Manicure",
    tagline: "Gel polish & spa care",
    icon: Gem,
    iconClass: "bg-pink-50 text-pink-700",
    hoverBorderClass: "hover:border-pink-200",
  },
  {
    slug: "barbering-beard",
    label: "Barbering & Beard",
    tagline: "Fades & hot towel shaves",
    icon: UserRound,
    iconClass: "bg-neutral-100 text-neutral-800",
    hoverBorderClass: "hover:border-neutral-300",
  },
  {
    slug: "waxing-threading",
    label: "Waxing & Threading",
    tagline: "Smooth skin & brows",
    icon: Feather,
    iconClass: "bg-amber-50 text-amber-700",
    hoverBorderClass: "hover:border-amber-200",
  },
  {
    slug: "makeup-lashes",
    label: "Makeup & Lashes",
    tagline: "Soft glam & lash lifts",
    icon: Brush,
    iconClass: "bg-violet-50 text-violet-700",
    hoverBorderClass: "hover:border-violet-200",
  },
  {
    slug: "body-treatment",
    label: "Body Treatment",
    tagline: "Scrubs, wraps & hammam",
    icon: Leaf,
    iconClass: "bg-emerald-50 text-emerald-700",
    hoverBorderClass: "hover:border-emerald-200",
  },
  {
    slug: "wellness-recovery",
    label: "Wellness & Recovery",
    tagline: "Sauna & deep recovery",
    icon: HeartPulse,
    iconClass: "bg-teal-50 text-teal-700",
    hoverBorderClass: "hover:border-teal-200",
  },
];

function CategoriesSkeleton() {
  return (
    <div className="mt-12 grid animate-pulse grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-5 lg:gap-5">
      {CATEGORIES.map((category) => (
        <div
          key={category.slug}
          className="flex h-38 flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-5 sm:h-40"
        >
          <div className="flex items-start justify-between">
            <div className="h-11 w-11 rounded-2xl bg-neutral-200/70" />
            <div className="h-4 w-4 rounded bg-neutral-200/50" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-4/5 rounded bg-neutral-200/80" />
            <div className="h-3 w-1/2 rounded bg-neutral-200/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function CategoriesContent() {
  await connection();

  let counts: Map<string, number> | null = null;

  try {
    const data = await getServices();
    if (Array.isArray(data)) {
      const nextCounts = new Map<string, number>();

      for (const item of data) {
        if (item.status && item.status !== "active") continue;
        const key = (item.category || "").trim().toLowerCase();
        if (!key) continue;
        nextCounts.set(key, (nextCounts.get(key) ?? 0) + 1);
      }

      counts = nextCounts;
    }
  } catch {
    counts = null;
  }

  return (
    <ul className="mt-12 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-5 lg:gap-5">
      {CATEGORIES.map((category) => {
        const Icon = category.icon;
        const count = counts ? (counts.get(category.slug) ?? 0) : null;
        const subtitle =
          count === null
            ? category.tagline
            : count === 0
              ? "Explore category"
              : `${count} ${count === 1 ? "service" : "services"}`;

        return (
          <li key={category.slug}>
            <Link
              href={`/services?category=${encodeURIComponent(category.slug)}`}
              className={cn(
                "group flex h-full flex-col justify-between gap-6 rounded-3xl border border-neutral-200/80 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm sm:p-5",
                category.hoverBorderClass
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105",
                    category.iconClass
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>

                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-neutral-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-900" />
              </div>

              <div className="min-w-0">
                <h3 className="text-[15px] leading-snug font-semibold tracking-tight text-neutral-950">
                  {category.label}
                </h3>
                <p className="mt-1 text-xs font-medium text-neutral-500">
                  {subtitle}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function CategoriesSection() {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="scroll-mt-24 border-y border-neutral-100 bg-neutral-50/70"
    >
      <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-22 lg:px-10">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="categories-heading"
              className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl"
            >
              Browse by category
            </h2>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-base">
              Hair salons, barbershops, nail studios, massage, and wellness
              treatments—all in one place.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 text-sm font-semibold text-neutral-950 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
          >
            <span>All services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<CategoriesSkeleton />}>
          <CategoriesContent />
        </Suspense>
      </div>
    </section>
  );
}
