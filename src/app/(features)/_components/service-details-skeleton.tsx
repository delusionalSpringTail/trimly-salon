export default function ServiceDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      {/* Title Skeleton */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="h-6 w-28 rounded-full bg-neutral-200/80" />
          <div className="h-6 w-20 rounded-full bg-neutral-200/70" />
        </div>
        <div className="h-9 w-2/3 rounded-xl bg-neutral-200/80" />
        <div className="h-4 w-1/2 rounded bg-neutral-200/60" />
      </div>

      {/* Gallery Skeleton */}
      <div className="grid grid-cols-1 gap-3 md:h-[440px] md:grid-cols-3 md:grid-rows-2">
        <div className="aspect-[4/3] rounded-2xl bg-neutral-200/70 md:col-span-2 md:row-span-2 md:h-full md:aspect-auto" />
        <div className="hidden rounded-2xl bg-neutral-200/60 md:block" />
        <div className="hidden rounded-2xl bg-neutral-200/60 md:block" />
      </div>

      {/* Two-Column Skeleton */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="h-36 rounded-3xl border border-neutral-200/70 bg-white p-6" />
          <div className="h-44 rounded-3xl border border-neutral-200/70 bg-white p-6" />
        </div>
        <div className="lg:col-span-4">
          <div className="h-80 rounded-3xl border border-neutral-200/70 bg-white p-6" />
        </div>
      </div>
    </div>
  );
}
