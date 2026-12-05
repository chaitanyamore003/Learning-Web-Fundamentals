import { useState } from "react";

const FAQS = [
  {
    question: "What features are live in this Blissora app?",
    answer:
      "Full user authentication (registration, sign in, JWT refresh, and logout) along with customer profile and password management are connected to the Express and PostgreSQL backend. The landing page showcases the salon booking experience.",
  },
  {
    question: "Can I test the customer account flow right now?",
    answer:
      "Yes. Click Get started or Sign In to create a new account, sign in securely, and update your name, phone number, or password from your account dashboard.",
  },
  {
    question: "How is the scheduling experience designed?",
    answer:
      "Blissora is designed around three calm steps—browsing categories like Hair, Spa, and Nails, picking an available specialist time slot, and reviewing transparent session details without phone calls.",
  },
  {
    question: "Are online payments or real salon charges active?",
    answer:
      "No payment gateway is connected in this full-stack portfolio project. The Payments preview tab demonstrates the visit summary and pricing transparency UI concept.",
  },
  {
    question: "What technology stack powers Blissora?",
    answer:
      "The frontend is built with React, React Router, Tailwind CSS, and React Hook Form; the backend uses Node.js, Express, Sequelize, PostgreSQL, and Zod validation.",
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
