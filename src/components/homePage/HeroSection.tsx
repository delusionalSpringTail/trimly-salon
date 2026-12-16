"use client";

import { Calendar, MapPin, Search } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function HeroSection() {
  const router = useRouter();
  const [treatment, setTreatment] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (treatment.trim()) params.set("treatment", treatment.trim());
    if (location.trim()) params.set("location", location.trim());
    if (date.trim()) params.set("date", date.trim());

    const queryString = params.toString();
    router.push(queryString ? `/services?${queryString}` : "/services");
  };

  return (
    <section className="relative flex min-h-[85vh] w-full flex-col overflow-hidden bg-linear-to-br from-fuchsia-100/70 via-purple-50/50 to-white pt-20 md:pt-24">
      {/* Background Image from /public (update filename if needed) */}
      <Image
        src="/hero-bg.png"
        alt="Soft gradient wellness background"
        fill
        priority
        className="pointer-events-none object-cover object-center"
      />

      {/* Centered Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pb-20 pt-10 text-center sm:px-6 lg:px-8">
        <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-neutral-950 sm:text-5xl md:text-6xl lg:text-[64px] lg:leading-[1.08]">
          Book local selfcare services
        </h1>

        <p className="mt-4 max-w-3xl text-base font-normal text-neutral-700 sm:mt-5 sm:text-lg md:text-xl">
          Discover top-rated salons, barbers, medspas, wellness studios and
          beauty experts trusted by millions worldwide
        </p>

        {/* Responsive Multi-Field Search Bar */}
        <form
          onSubmit={handleSearch}
          className="mt-9 w-full max-w-4xl rounded-3xl border border-fuchsia-200/90 bg-white p-2 shadow-[0_12px_40px_-10px_rgba(217,70,239,0.22)] md:mt-11 md:rounded-full md:p-2"
        >
          <div className="flex flex-col divide-y divide-neutral-200/80 md:flex-row md:items-center md:divide-x md:divide-y-0">
            {/* Field 1: All treatments */}
            <label className="flex flex-1 cursor-text items-center gap-3 px-4 py-3 md:py-2.5 md:pl-5">
              <Search className="h-5 w-5 shrink-0 text-neutral-500" />
              <input
                type="text"
                value={treatment}
                onChange={(e) => setTreatment(e.target.value)}
                placeholder="All treatments"
                className="w-full bg-transparent text-sm font-medium text-neutral-900 placeholder:text-neutral-600 focus:outline-none md:text-[15px]"
              />
            </label>

            {/* Field 2: Current location */}
            <label className="flex flex-1 cursor-text items-center gap-3 px-4 py-3 md:py-2.5">
              <MapPin className="h-5 w-5 shrink-0 text-neutral-500" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Current location"
                className="w-full bg-transparent text-sm font-medium text-neutral-900 placeholder:text-neutral-600 focus:outline-none md:text-[15px]"
              />
            </label>

            {/* Field 3: Any time */}
            <label className="flex flex-1 cursor-text items-center gap-3 px-4 py-3 md:py-2.5">
              <Calendar className="h-5 w-5 shrink-0 text-neutral-500" />
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="Any time"
                className="w-full bg-transparent text-sm font-medium text-neutral-900 placeholder:text-neutral-600 focus:outline-none md:text-[15px]"
              />
            </label>

            {/* Search Button -> Routes to /services */}
            <div className="pt-2 md:pl-2 md:pt-0">
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-neutral-950 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 active:scale-[0.99] md:w-auto md:text-[15px]"
              >
                Search
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
