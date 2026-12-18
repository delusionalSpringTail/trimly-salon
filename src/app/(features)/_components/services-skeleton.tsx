export default function ServicesSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="animate-pulse space-y-6">
      {/* Toolbar Skeleton */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200/80 bg-white p-3.5 md:grid-cols-12">
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-5" />
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-3" />
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-2" />
        <div className="h-11 rounded-xl bg-neutral-100 md:col-span-2" />
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="space-y-3">
            <div className="aspect-[4/3] w-full rounded-2xl bg-neutral-200/70" />
            <div className="space-y-2 px-0.5">
              <div className="flex items-center justify-between gap-3">
                <div className="h-4 w-2/3 rounded bg-neutral-200/80" />
                <div className="h-4 w-12 rounded bg-neutral-200/80" />
              </div>
              <div className="h-3.5 w-1/2 rounded bg-neutral-200/60" />
              <div className="h-3.5 w-3/5 rounded bg-neutral-200/50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
