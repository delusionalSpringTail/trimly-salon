import { Suspense } from "react";
import type { Metadata } from "next";
import { ServiceForm } from "../../../../_components/service-form";

export const metadata: Metadata = {
  title: "Add Service — Trimly",
};

function ServiceFormSkeleton() {
  return (
    <div className="max-w-4xl animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-lg bg-neutral-200/80" />
        <div className="h-4 w-80 rounded-lg bg-neutral-200/60" />
      </div>
      <div className="space-y-4 rounded-3xl border border-neutral-200/80 bg-white p-8">
        <div className="h-11 w-full rounded-xl bg-neutral-100" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-11 rounded-xl bg-neutral-100" />
          <div className="h-11 rounded-xl bg-neutral-100" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="aspect-video rounded-2xl bg-neutral-100" />
          <div className="aspect-video rounded-2xl bg-neutral-100" />
          <div className="aspect-video rounded-2xl bg-neutral-100" />
        </div>
      </div>
    </div>
  );
}

export default function ManageServicePage() {
  return (
    <Suspense fallback={<ServiceFormSkeleton />}>
      <ServiceForm />
    </Suspense>
  );
}
