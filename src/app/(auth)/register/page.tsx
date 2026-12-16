import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import RegisterForm from "../_components/register-form";

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-linear-to-br from-fuchsia-100/60 via-purple-50/40 to-white px-4 py-6 sm:px-6 lg:px-10">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-2xl -translate-x-1/2 rounded-full bg-fuchsia-200/30 blur-3xl" />

      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link
          href="/"
          className="font-logo text-[30px] font-bold tracking-tight text-neutral-950 transition-opacity hover:opacity-80 md:text-[34px]"
        >
          Trimly
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/90 bg-white/80 px-4 py-2 text-sm font-medium text-neutral-700 backdrop-blur-sm transition-colors hover:bg-white hover:text-neutral-950"
        >
          <ArrowLeft size={15} />
          <span>Back to home</span>
        </Link>
      </header>

      {/* Centered Registration Card */}
      <section className="relative z-10 my-auto flex w-full items-center justify-center py-8">
        <Suspense
          fallback={
            <div className="h-[580px] w-full max-w-[440px] animate-pulse rounded-3xl border border-neutral-200/80 bg-white/80" />
          }
        >
          <RegisterForm />
        </Suspense>
      </section>

      {/* Bottom Copyright */}
      <footer className="relative z-10 text-center text-xs text-neutral-400">
        © {new Date().getFullYear()} Trimly. All rights reserved.
      </footer>
    </main>
  );
}
