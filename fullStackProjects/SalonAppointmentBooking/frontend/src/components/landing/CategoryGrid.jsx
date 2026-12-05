import { Link } from "react-router-dom";
import Card from "../shared/Card";

const CATEGORIES = [
  {
    title: "Hair",
    description:
      "Cuts, custom colour, gloss treatments, and signature blowouts matched to your stylist.",
    icon: (
      <svg
        className="h-12 w-12 text-lavender"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z"
        />
      </svg>
    ),
  },
  {
    title: "Spa",
    description:
      "Restorative facials, aromatherapy massages, and quiet recovery sessions built around your schedule.",
    icon: (
      <svg
        className="h-12 w-12 text-lavender"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 3c2.5 3.5 5 6.5 5 10a5 5 0 11-10 0c0-3.5 2.5-6.5 5-10z"
        />
      </svg>
    ),
  },
  {
    title: "Nails",
    description:
      "Structured manicures, botanical pedicures, and detailed nail care with transparent session times.",
    icon: (
      <svg
        className="h-12 w-12 text-lavender"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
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

export default function CategoryGrid() {
  return (
    <section
      id="categories"
      className="border-t border-charcoal/5 bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="font-serif font-bold tracking-tight text-3xl text-charcoal sm:text-4xl">
            Flexible care for every type of routine
          </h2>
          <p className="mt-4 text-charcoal/60">
            Whether you are booking a quick refresh or a full studio afternoon,
            every service category lives in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORIES.map((category) => (
            <Card
              key={category.title}
              className="group flex flex-col border border-charcoal/10 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-charcoal/5 bg-cream">
                <div className="absolute h-28 w-28 rounded-full bg-lavender/10 transition-transform duration-300 group-hover:scale-110" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-charcoal/5 bg-white shadow-sm">
                  {category.icon}
                </div>
              </div>

              <h3 className="mt-6 font-serif text-xl font-bold tracking-tight text-charcoal">
                {category.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/60">
                {category.description}
              </p>

              <Link
                to="/register"
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-lavender transition-colors hover:text-charcoal"
              >
                <span>Learn more</span>
                <span aria-hidden="true">&rsaquo;</span>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
