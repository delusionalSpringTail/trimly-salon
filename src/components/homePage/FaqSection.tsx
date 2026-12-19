"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "how-to-book",
    question: "How do I book an appointment?",
    answer:
      "Open any service from the catalog, review the duration, price, and deposit details, then pick your preferred appointment date to submit your booking. You can track its status anytime from your dashboard.",
  },
  {
    id: "stripe-payment",
    question: "How does payment work with Stripe?",
    answer:
      "Once your booking is created, you can pay online directly through Stripe Checkout. After completing payment, your booking is automatically verified and updated to paid with your receipt details saved in your account.",
  },
  {
    id: "security-deposit",
    question: "Why do some services include a security deposit?",
    answer:
      "High-demand treatments and longer studio sessions may require a small upfront deposit to hold your reserved time. Every fee is displayed clearly before you book so there are no surprises at checkout.",
  },
  {
    id: "cancel-appointment",
    question: "Can I cancel a booking if my plans change?",
    answer:
      "Yes. Pending appointments can be canceled directly from your dashboard before they are confirmed. If an appointment has already been confirmed or paid, reach out to the studio or support team for help.",
  },
  {
    id: "instant-book",
    question: "What does Instant book mean?",
    answer:
      "Services marked with Instant book are set up for faster confirmation and priority scheduling. You can browse eligible listings straight from the Featured section or filter the full services catalog.",
  },
  {
    id: "booking-status",
    question: "How will I know when my booking is confirmed?",
    answer:
      "Every appointment appears in your dashboard with clear appointment and payment statuses—Pending, Confirmed, or Canceled—so you always know where your request stands.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-24 border-y border-neutral-100 bg-neutral-50/70"
    >
      <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-22 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2
                id="faq-heading"
                className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl"
              >
                Frequently asked questions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
                Clear answers about booking dates, deposits, cancellations, and
                secure Stripe payments.
              </p>

              <div className="mt-8 rounded-3xl border border-neutral-200/80 bg-white p-5 shadow-2xs">
                <p className="text-sm font-semibold text-neutral-950">
                  Still have a question?
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                  Send us a quick note or explore service pages for studio
                  facilities, durations, and booking notes.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <a
                    href="mailto:support@trimly.com"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-neutral-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Email support</span>
                  </a>

                  <Link
                    href="/services"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
                  >
                    <span>Browse services</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Accordion Column */}
          <div className="space-y-3 lg:col-span-8">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "overflow-hidden rounded-2xl border bg-white transition-all duration-200",
                    isOpen
                      ? "border-neutral-300 shadow-sm"
                      : "border-neutral-200/80 shadow-2xs hover:border-neutral-300/90"
                  )}
                >
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4.5 text-left sm:px-6 sm:py-5"
                    >
                      <span className="text-[15px] font-semibold tracking-tight text-neutral-950 sm:text-base">
                        {item.question}
                      </span>

                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                          isOpen
                            ? "rotate-45 border-neutral-950 bg-neutral-950 text-white"
                            : "border-neutral-200 bg-neutral-50 text-neutral-600"
                        )}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-250 ease-out",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-neutral-100 px-5 pt-3.5 pb-5 text-sm leading-relaxed text-neutral-600 sm:px-6">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
