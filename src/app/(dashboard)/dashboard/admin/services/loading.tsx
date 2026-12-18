export default function ManageServicesLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-center justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-neutral-200/80" />
          <div className="h-4 w-72 rounded-lg bg-neutral-200/60" />
        </div>
        <div className="h-10 w-32 rounded-full bg-neutral-200/80" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white">
        <div className="h-12 bg-neutral-50" />
        <div className="divide-y divide-neutral-100">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-14 rounded-xl bg-neutral-200/70" />
                <div className="space-y-1.5">
                  <div className="h-4 w-48 rounded bg-neutral-200/80" />
                  <div className="h-3 w-32 rounded bg-neutral-200/50" />
                </div>
              </div>
              <div className="h-6 w-20 rounded-full bg-neutral-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
