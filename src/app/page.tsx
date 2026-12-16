import Navbar from "@/components/homePage/Navbar";
import HeroSection from "@/components/homePage/HeroSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-neutral-950">
      <Navbar />
      <HeroSection />

      {/* Anchor Target: How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-10"
      >
        <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
        <p className="mt-2 text-neutral-600">
          Browse local studios, pick a time slot, and book instantly.
        </p>
      </section>

      {/* Anchor Target: Categories */}
      <section
        id="categories"
        className="mx-auto max-w-7xl scroll-mt-24 border-t border-neutral-100 px-4 py-20 sm:px-6 lg:px-10"
      >
        <h2 className="text-3xl font-bold tracking-tight">Categories</h2>
        <p className="mt-2 text-neutral-600">
          Hair salons, barbershops, nail studios, massage, and wellness spas.
        </p>
      </section>

      {/* Anchor Target: Reviews */}
      <section
        id="reviews"
        className="mx-auto max-w-7xl scroll-mt-24 border-t border-neutral-100 px-4 py-20 sm:px-6 lg:px-10"
      >
        <h2 className="text-3xl font-bold tracking-tight">Reviews</h2>
        <p className="mt-2 text-neutral-600">
          Verified feedback from real appointments.
        </p>
      </section>

      {/* Anchor Target: FAQ */}
      <section
        id="faq"
        className="mx-auto max-w-7xl scroll-mt-24 border-t border-neutral-100 px-4 py-20 sm:px-6 lg:px-10"
      >
        <h2 className="text-3xl font-bold tracking-tight">FAQ</h2>
        <p className="mt-2 text-neutral-600">
          Answers to common booking, cancellation, and payment questions.
        </p>
      </section>
    </main>
  );
}
