const STATS = [
  {
    value: "+26%",
    label: "Retention goal",
    description:
      "Built to increase client retention by 26% through effortless online rebooking.",
  },
  {
    value: "$1.4K",
    label: "Efficiency potential",
    description:
      "Designed to streamline studio workflows and reduce missed-appointment overhead.",
  },
  {
    value: "24/7",
    label: "Always-on scheduling",
    description:
      "Streamlined scheduling for modern salons, accessible anytime on desktop or mobile.",
  },
];

export default function StatsBanner() {
  return (
    <section className="w-full bg-charcoal py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 text-center md:grid-cols-3 md:gap-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-2">
              <p className="font-serif text-4xl font-bold tracking-tight text-lavender sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-2 text-base font-medium text-cream/80">
                {stat.label}
              </p>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-cream/60">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
