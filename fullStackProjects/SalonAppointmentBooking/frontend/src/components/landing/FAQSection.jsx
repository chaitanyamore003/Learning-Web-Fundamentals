import { useState } from "react";

const FAQS = [
  {
    question: "How do I reschedule an appointment?",
    answer:
      "Sign in to your Blissora account, open your upcoming appointments, and select a new open time slot that fits your day—no phone call needed.",
  },
  {
    question: "Can I choose a specific stylist or specialist?",
    answer:
      "Yes. During booking you can filter availability by your preferred hair stylist, aesthetician, or nail specialist before confirming your visit.",
  },
  {
    question: "What is your cancellation policy?",
    answer:
      "You can modify or cancel bookings up to 24 hours before your scheduled start time directly from your account dashboard at no charge.",
  },
  {
    question: "How do booking reminders work?",
    answer:
      "Once your appointment is confirmed, Blissora sends timely reminders with your service details, specialist name, and arrival notes.",
  },
  {
    question: "Do I need to pay upfront when I book?",
    answer:
      "Most salon and spa appointments can be reserved without upfront payment, with transparent total pricing shown clearly before you confirm.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-20 sm:px-6 sm:py-24">
      <div className="mb-12 text-center">
        <h2 className="font-serif font-bold tracking-tight text-3xl text-charcoal sm:text-4xl">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-charcoal/60">
          Everything you need to know about booking and managing your visits.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${idx}`;
          const buttonId = `faq-button-${idx}`;

          return (
            <div
              key={item.question}
              className="rounded-xl border border-charcoal/10 bg-white transition-colors"
            >
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              >
                <span className="font-serif text-base font-semibold text-charcoal sm:text-lg">
                  {item.question}
                </span>
                <svg
                  className={[
                    "h-5 w-5 shrink-0 text-charcoal/60 transition-transform duration-200",
                    isOpen ? "rotate-180" : "",
                  ].join(" ")}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="border-t border-charcoal/10 px-6 pb-5 pt-4 text-sm leading-relaxed text-charcoal/70"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
