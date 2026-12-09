import { Link } from "react-router-dom";

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "Explore treatments", to: "/#categories" },
  { label: "How it works", to: "/#features" },
  { label: "Sign in", to: "/login" },
  { label: "Create an account", to: "/register" },
];

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/chaitanyamore003",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/chaitanya-more-472203244/",
  },
  {
    label: "Project repository",
    href: "https://github.com/chaitanyamore/blissora",
  },
];

const FOCUS_CLASSES = `
  rounded-sm focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-brand-accent
  focus-visible:ring-offset-4 focus-visible:ring-offset-ink
`;

const LINK_CLASSES = `
  ${FOCUS_CLASSES}
  group inline-flex min-h-9 items-center gap-2
  text-sm leading-6 text-white/70
  transition-colors duration-200
  hover:text-white
  motion-reduce:transition-none
`;

function FooterIcon({ name, className = "h-4 w-4" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {name === "external" && <path d="M7 17 17 7M7 7h10v10" />}

      {name === "arrow" && <path d="M4 12h16m-6-6 6 6-6 6" />}

      {name === "sparkle" && (
        <>
          <path d="M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2Z" />
        </>
      )}
    </svg>
  );
}

function FooterHeading({ children }) {
  return (
    <h2
      className="
        mb-4 font-sans text-[13px]
        font-semibold tracking-wide text-white
        sm:mb-5
      "
    >
      {children}
    </h2>
  );
}

export default function Footer() {
  return (
    <footer className="bg-ink font-sans text-white">
      <div
        className="
          mx-auto max-w-[90rem]
          px-4 sm:px-6 lg:px-10
        "
      >
        {/* Main footer */}
        <div
          className="
            grid grid-cols-2 gap-x-6 gap-y-10
            pb-10 pt-12 sm:pb-12 sm:pt-16
            lg:grid-cols-12 lg:gap-10 lg:py-16
          "
        >
          {/* Brand */}
          <div className="col-span-2 lg:col-span-6">
            <Link
              to="/"
              aria-label="Blissora home"
              className={`
                ${FOCUS_CLASSES}
                inline-flex items-center gap-2.5
              `}
            >
              <img
                src="/BlissoraLogo.png"
                alt=""
                width={36}
                height={36}
                loading="lazy"
                className="
                  h-9 w-9 shrink-0 rounded-full
                  bg-white object-contain
                "
              />

              <span
                className="
                  font-display text-[25px]
                  font-bold leading-none
                  tracking-[-0.055em]
                "
              >
                Blissora
                <span className="text-brand-accent">.</span>
              </span>
            </Link>

            <p
              className="
                mt-7 font-display text-[28px]
                font-semibold leading-[1.25]
                tracking-headline sm:text-[34px]
              "
            >
              Good days begin with
              <br />a little{" "}
              <span
                className="
                  font-editorial font-semibold
                  italic text-brand-accent
                "
              >
                self-care.
              </span>
            </p>

            <p
              className="
                mt-4 max-w-[340px]
                text-sm leading-7 text-white/70
              "
            >
              Discover beauty and wellness treatments that fit your lifestyle.
              Make more time for the things that make you feel good.
            </p>

            <Link
              to="/#categories"
              className={`
                ${FOCUS_CLASSES}
                group mt-6 inline-flex min-h-10
                items-center gap-3 text-sm
                font-semibold text-brand-accent
                transition-colors hover:text-white
                motion-reduce:transition-none
              `}
            >
              Explore treatments
              <FooterIcon
                name="arrow"
                className="
                  h-4 w-4 transition-transform
                  duration-200 group-hover:translate-x-1
                  motion-reduce:transform-none
                  motion-reduce:transition-none
                "
              />
            </Link>
          </div>

          {/* Product navigation */}
          <nav aria-label="Explore Blissora" className="min-w-0 lg:col-span-3">
            <FooterHeading>Explore Blissora</FooterHeading>

            <ul className="space-y-1">
              {QUICK_LINKS.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className={LINK_CLASSES}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Developer navigation */}
          <nav aria-label="Developer links" className="min-w-0 lg:col-span-3">
            <FooterHeading>Behind Blissora</FooterHeading>

            <ul className="space-y-1">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK_CLASSES}
                  >
                    <span>{label}</span>

                    <FooterIcon
                      name="external"
                      className="
                        h-3.5 w-3.5 shrink-0
                        text-white/50 transition-colors
                        group-hover:text-brand-accent
                        motion-reduce:transition-none
                      "
                    />

                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Brand signature */}
        <div
          className="
            flex flex-col gap-3
            border-y border-white/10
            py-5 sm:flex-row sm:items-center
            sm:justify-between
          "
        >
          <div className="flex items-center gap-2.5">
            <FooterIcon name="sparkle" className="h-4 w-4 text-brand-accent" />

            <span className="text-xs font-medium text-white/70">
              Beauty &amp; wellness, on your terms.
            </span>
          </div>

          <span
            className="
              text-[10px] font-semibold uppercase
              tracking-eyebrow text-brand-accent
            "
          >
            Make time for you.
          </span>
        </div>

        {/* Legal and developer attribution */}
        <div
          className="
            flex flex-col gap-3 py-6
            text-xs leading-6 text-white/65
            sm:flex-row sm:items-center
            sm:justify-between
          "
        >
          <p>© {new Date().getFullYear()} Blissora. All rights reserved.</p>

          <p>
            Designed and developed by{" "}
            <a
              href="https://www.linkedin.com/in/chaitanya-more-472203244/"
              target="_blank"
              rel="noopener noreferrer"
              className={`
                ${FOCUS_CLASSES}
                font-medium text-white
                underline-offset-4
                transition-colors
                hover:text-brand-accent hover:underline
                motion-reduce:transition-none
              `}
            >
              Chaitanya More
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
