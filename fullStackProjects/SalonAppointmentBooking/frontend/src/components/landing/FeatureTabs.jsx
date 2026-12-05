import { useState } from "react";
import { Link } from "react-router-dom";

const TABS = [
  {
    id: "Booking",
    headline: "Book any treatment in seconds",
    body: "Browse open times across hair, spa, and nail specialists without calling the front desk. Pick your service, choose your favourite stylist, and lock in your visit in two taps.",
    cta: "Explore online booking",
    mockup: {
      title: "Available Today",
      subtitle: "Friday, Oct 24",
      items: [
        { name: "Signature Facial", meta: "60 min · Sarah M.", status: "2:00 PM", highlight: true },
        { name: "Gloss & Blowout", meta: "45 min · Elena R.", status: "3:30 PM", highlight: false },
        { name: "Botanical Manicure", meta: "40 min · Maya K.", status: "4:15 PM", highlight: false },
      ],
      summaryLabel: "Instant confirmation",
      summaryValue: "No deposit required",
    },
  },
  {
    id: "Scheduling",
    headline: "Stay effortlessly in sync",
    body: "View upcoming visits, reschedule with zero friction, and receive gentle reminders before every appointment. Your self-care calendar stays organized in one calm place.",
    cta: "See scheduling tools",
    mockup: {
      title: "Weekly Schedule",
      subtitle: "Oct 20 – Oct 26",
      items: [
        { name: "Tue · Aromatherapy Massage", meta: "11:00 AM · Studio 2", status: "Confirmed", highlight: false },
        { name: "Fri · Signature Facial", meta: "2:00 PM · Studio 1", status: "Upcoming", highlight: true },
        { name: "Sun · Deep Conditioning", meta: "10:30 AM · Chair 4", status: "Reminder set", highlight: false },
      ],
      summaryLabel: "Calendar sync",
      summaryValue: "24h free reschedule",
    },
  },
  {
    id: "Payments",
    headline: "Transparent pricing, seamless checkout",
    body: "Know the full service duration and price before you arrive. Manage digital receipts, gratuity preferences, and saved payment methods securely from your account.",
    cta: "Create your account",
    mockup: {
      title: "Sample Visit Summary",
      subtitle: "Preview Checkout",
      items: [
        { name: "Signature Facial", meta: "60 min session", status: "$120.00", highlight: true },
        { name: "Hydrating Eye Mask", meta: "Add-on treatment", status: "$25.00", highlight: false },
        { name: "Studio Wellness Fee", meta: "Included amenities", status: "$0.00", highlight: false },
      ],
      summaryLabel: "Estimated total at studio",
      summaryValue: "$145.00",
    },
  },
];

export default function FeatureTabs() {
  const [activeTab, setActiveTab] = useState("Booking");
  const current = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto mb-12 max-w-2xl text-center animate-fade-in-up">
        <h2 className="font-serif font-bold tracking-tight text-3xl text-charcoal sm:text-4xl">
          Run your routine with confidence
        </h2>
        <p className="mt-4 text-charcoal/60">
          Every stage of your salon experience—from discovery to checkout—built
          for calm, modern clarity.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Blissora platform features"
          className="flex flex-wrap items-center justify-center gap-2 border-b border-charcoal/10 bg-cream/60 px-4 py-3.5 sm:px-6"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-charcoal text-white shadow-sm"
                    : "text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal",
                ].join(" ")}
              >
                {tab.id}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div
          role="tabpanel"
          className="grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:p-12"
        >
          {/* Left copy */}
          <div className="lg:col-span-5">
            <h3 className="font-serif font-bold tracking-tight text-2xl text-charcoal sm:text-3xl">
              {current.headline}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/70 sm:text-base">
              {current.body}
            </p>
            <Link
              to="/register"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-lavender transition-colors hover:text-charcoal"
            >
              <span>{current.cta}</span>
              <span aria-hidden="true">&rsaquo;</span>
            </Link>
          </div>

          {/* Right CSS dashboard / calendar mockup */}
          <div className="lg:col-span-7">
            <div className="relative rounded-2xl border border-charcoal/10 bg-cream p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-charcoal/10 pb-3">
                <div>
                  <p className="font-serif text-base font-bold text-charcoal">
                    {current.mockup.title}
                  </p>
                  <p className="text-xs text-charcoal/60">
                    {current.mockup.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-charcoal/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-lavender/60" />
                  <span className="h-2.5 w-2.5 rounded-full bg-charcoal/30" />
                </div>
              </div>

              <div className="space-y-3">
                {current.mockup.items.map((item) => (
                  <div
                    key={item.name}
                    className={[
                      "flex items-center justify-between gap-4 rounded-xl border p-3.5 transition-colors",
                      item.highlight
                        ? "border-lavender/30 bg-white shadow-sm"
                        : "border-charcoal/10 bg-white/80",
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={[
                          "h-9 w-1.5 rounded-full",
                          item.highlight ? "bg-lavender" : "bg-charcoal/15",
                        ].join(" ")}
                      />
                      <div>
                        <p className="text-sm font-medium text-charcoal">
                          {item.name}
                        </p>
                        <p className="text-xs text-charcoal/60">{item.meta}</p>
                      </div>
                    </div>
                    <span
                      className={[
                        "shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium",
                        item.highlight
                          ? "bg-lavender/10 text-lavender"
                          : "bg-charcoal/5 text-charcoal/70",
                      ].join(" ")}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-charcoal/10 bg-white px-4 py-3">
                <span className="text-xs font-medium text-charcoal/60">
                  {current.mockup.summaryLabel}
                </span>
                <span className="text-sm font-semibold text-charcoal">
                  {current.mockup.summaryValue}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
