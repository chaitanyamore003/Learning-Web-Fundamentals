import { Link } from "react-router-dom";
import BookingMockup from "./BookingMockup";

export default function HeroSection() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24 lg:pt-28">
      {/* Abstract background shape */}
      <div className="pointer-events-none absolute top-0 right-0 -z-10 h-[520px] w-[520px] translate-x-1/3 -translate-y-1/4 rounded-full bg-lavender/10 blur-3xl" />

      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Left: Copy */}
        <div className="max-w-xl animate-fade-in-up lg:col-span-6">
          <h1 className="font-serif font-bold tracking-tight text-5xl leading-[1.08] text-charcoal sm:text-6xl lg:text-7xl">
            A little bliss, <br className="hidden sm:block" />
            <span className="text-lavender">a lot of beauty.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-charcoal/70">
            Self-care shouldn&apos;t take a phone call. Blissora brings your
            favourite salon services into one calm, considered space — book when
            it suits you.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row animate-fade-in-up delay-100">
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-xl bg-lavender px-8 py-4 text-base font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-lavender/90 hover:shadow-md"
            >
              Get started
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-xl border border-charcoal/10 bg-white px-8 py-4 text-base font-medium text-charcoal transition-all hover:bg-charcoal/5"
            >
              See how it works
            </a>
          </div>

          <div className="mt-10 flex items-center gap-6 border-t border-charcoal/10 pt-6">
            <span className="font-serif text-3xl font-bold tracking-tight text-charcoal">
              24/7
            </span>
            <p className="max-w-xs text-xs leading-relaxed text-charcoal/60">
              Streamlined self-care scheduling built to replace back-and-forth
              salon phone calls.
            </p>
          </div>
        </div>

        {/* Right: Asymmetric stacked grid of 3 cards */}
        <div className="relative lg:col-span-6 animate-fade-in-up delay-200">
          <div className="relative mx-auto max-w-lg pb-10 pt-6 sm:px-6">
            {/* Back card 1: Top-left lavender accent card */}
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-lavender/20 bg-lavender/10 p-4 backdrop-blur-sm sm:mb-0 sm:w-64 sm:translate-x-0 sm:translate-y-2 lg:absolute lg:-top-4 lg:left-0 lg:z-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lavender shadow-sm">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-charcoal">
                  Instant confirmation
                </p>
                <p className="text-xs text-charcoal/60">
                  Real-time stylist slots
                </p>
              </div>
            </div>

            {/* Primary foreground card */}
            <div className="relative z-10 lg:mt-10 lg:ml-8">
              <BookingMockup />
            </div>

            {/* Back card 2: Bottom-right charcoal tint card */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-charcoal/10 bg-charcoal/5 p-4 backdrop-blur-sm sm:ml-auto sm:w-64 lg:absolute lg:bottom-0 lg:right-0 lg:z-20 lg:bg-white lg:shadow-lg">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-charcoal/5 text-charcoal">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-charcoal">
                  Verified specialists
                </p>
                <p className="text-xs text-charcoal/60">
                  Curated stylist &amp; spa profiles
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
