import { Check, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReviewItem {
  id: string;
  name: string;
  initials: string;
  avatarClass: string;
  rating: number;
  service: string;
  area: string;
  date: string;
  quote: string;
}

const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    name: "Nadia Rahman",
    initials: "NR",
    avatarClass: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/70",
    rating: 5,
    service: "Aromatherapy Full Body Massage",
    area: "Gulshan",
    date: "Dec 2026",
    quote:
      "Booking took less than a minute and the price and deposit were completely clear upfront. The suite was spotless and easily one of the calmest massages I have had.",
  },
  {
    id: "rev-2",
    name: "Tariq Hasan",
    initials: "TH",
    avatarClass: "bg-neutral-100 text-neutral-800 border-neutral-200",
    rating: 5,
    service: "Executive Haircut & Hot Towel Shave",
    area: "Banani",
    date: "Dec 2026",
    quote:
      "Sharp fade, relaxing hot-towel finish, and zero waiting around when I arrived. Seeing my booking status update right in the dashboard made planning my week simple.",
  },
  {
    id: "rev-3",
    name: "Farhana Karim",
    initials: "FK",
    avatarClass: "bg-sky-50 text-sky-700 border-sky-200/70",
    rating: 5,
    service: "HydraGlow Deep Cleansing Facial",
    area: "Gulshan",
    date: "Nov 2026",
    quote:
      "My skin felt brighter immediately after the session. Paying through Stripe Checkout felt much smoother and safer than juggling cash or bank transfers.",
  },
  {
    id: "rev-4",
    name: "Maya Chowdhury",
    initials: "MC",
    avatarClass: "bg-rose-50 text-rose-700 border-rose-200/70",
    rating: 5,
    service: "Custom Balayage & Gloss Treatment",
    area: "Dhanmondi",
    date: "Nov 2026",
    quote:
      "The consultation was thorough and the blend came out super natural without drying my hair. I appreciated knowing the exact duration before confirming my date.",
  },
  {
    id: "rev-5",
    name: "Imran Ahmed",
    initials: "IA",
    avatarClass: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    rating: 4,
    service: "Deep Tissue Recovery & Sauna",
    area: "Banani",
    date: "Nov 2026",
    quote:
      "Great post-workout recovery session—the therapist actually listened to where I was tight. Clean facilities and quick checkout from start to finish.",
  },
  {
    id: "rev-6",
    name: "Sadia Akter",
    initials: "SA",
    avatarClass: "bg-purple-50 text-purple-700 border-purple-200/70",
    rating: 5,
    service: "Luxury Gel Manicure & Spa Pedicure",
    area: "Uttara",
    date: "Oct 2026",
    quote:
      "Everything was properly sterilized, the staff were warm, and my gel polish lasted over two weeks with zero chipping. I already booked my next visit.",
  },
];

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <Star
          key={idx}
          className={cn(
            "h-4 w-4",
            idx < rating
              ? "fill-amber-400 text-amber-400"
              : "fill-neutral-100 text-neutral-200"
          )}
        />
      ))}
    </div>
  );
}

export default function ReviewsSection() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-18 sm:px-6 sm:py-22 lg:px-10"
    >
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="reviews-heading"
            className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl"
          >
            Reviews
          </h2>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-base">
            Feedback from real-style salon, barber, and wellness appointments
            booked through Trimly.
          </p>
        </div>

        {/* Rating Summary */}
        <div className="flex w-fit items-center gap-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 px-5 py-3.5">
          <span className="text-3xl font-bold tracking-tight tabular-nums text-neutral-950">
            4.9
          </span>
          <div className="border-l border-neutral-200 pl-4">
            <RatingStars rating={5} />
            <p className="mt-1 text-xs font-medium text-neutral-500">
              Average across verified visits
            </p>
          </div>
        </div>
      </div>

      {/* Review Cards */}
      <ul className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {REVIEWS.map((review) => (
          <li
            key={review.id}
            className="flex h-full flex-col justify-between rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-sm lg:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <RatingStars rating={review.rating} />
                <span className="text-xs font-medium text-neutral-400">
                  {review.date}
                </span>
              </div>

              <blockquote className="mt-4 text-sm leading-relaxed text-neutral-700">
                &ldquo;{review.quote}&rdquo;
              </blockquote>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                    review.avatarClass
                  )}
                >
                  {review.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-950">
                    {review.name}
                  </p>
                  <p className="truncate text-xs text-neutral-500">
                    {review.service} · {review.area}
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Verified</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
