const STATS = [
  {
    value: "+26%",
    label: "More repeat visits",
    description:
      "Clients rebook their favourite salon and spa treatments faster with one-tap scheduling.",
  },
  {
    value: "$1.4K",
    label: "Time & value saved",
    description:
      "Streamlined reminders and instant confirmations keep every appointment running smoothly.",
  },
  {
    value: "98%",
    label: "On-time arrival rate",
    description:
      "Clear booking summaries and automated reminders help guests arrive relaxed and prepared.",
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
