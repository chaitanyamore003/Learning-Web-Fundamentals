import Card from "../shared/Card";

const FEATURES = [
  {
    title: "Find your moment",
    body: "Browse services and specialists that fit the way you want to feel.",
    icon: (
      <svg
        className="w-6 h-6 text-lavender"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
    ),
  },
  {
    title: "Book with ease",
    body: "Pick a time that works. Confirm in a few taps, no phone calls required.",
    icon: (
      <svg
        className="w-6 h-6 text-lavender"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    title: "Glow with confidence",
    body: "Arrive knowing exactly what's booked and who you'll be seeing.",
    icon: (
      <svg
        className="w-6 h-6 text-lavender"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
        />
      </svg>
    ),
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="mx-auto max-w-6xl px-4 py-24 sm:px-6 bg-cream"
    >
      <div className="text-center max-w-2xl mx-auto mb-16 animate-fade-in-up">
        <h2 className="font-serif font-bold tracking-tight text-3xl text-charcoal sm:text-4xl">
          Run your self-care routine, effortlessly.
        </h2>
        <p className="mt-4 text-charcoal/60">
          Everything you need to manage your appointments, discover new
          treatments, and prioritize your well-being.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FEATURES.map((feature, idx) => (
          <Card
            key={feature.title}
            className={`group border border-charcoal/10 p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in-up delay-${(idx + 1) * 100}`}
          >
            <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-cream transition-colors group-hover:bg-lavender/10">
              {feature.icon}
            </div>
            <h3 className="font-serif font-bold tracking-tight text-xl text-charcoal">
              {feature.title}
            </h3>
            <p className="mt-3 text-sm text-charcoal/60 leading-relaxed">
              {feature.body}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
