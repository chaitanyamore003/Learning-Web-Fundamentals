import { Link } from "react-router-dom";

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "Features", to: "/#features" },
  { label: "Categories", to: "/#categories" },
  { label: "Sign In", to: "/login" },
];

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/chaitanyamore003",
    icon: (
      <svg
        className="h-4 w-4"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/chaitanya-more-472203244/",
    icon: (
      <svg
        className="h-4 w-4"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    label: "Project",
    href: "https://github.com/chaitanyamore/blissora", // Update with your actual repo URL
    icon: (
      <svg
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
        />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-charcoal/10 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          {/* Column 1: Brand + tagline */}
          <div className="sm:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 font-serif text-2xl font-bold tracking-tight text-charcoal transition-opacity hover:opacity-80"
            >
              <img
                src="/BlissoraLogo.png"
                alt=""
                className="h-8 w-8 shrink-0 rounded-full"
              />
              <span>Blissora</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-charcoal/60">
              A little bliss, a lot of beauty. Modern salon, spa, and wellness
              booking built for calm everyday care.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h2 className="font-serif text-sm font-bold tracking-tight text-charcoal">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-sm text-charcoal/60 transition-colors hover:text-charcoal"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Developer / Social Links */}
          <div>
            <h2 className="font-serif text-sm font-bold tracking-tight text-charcoal">
              Developer
            </h2>
            <ul className="mt-4 space-y-3">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2.5 text-sm text-charcoal/60 transition-colors hover:text-charcoal"
                  >
                    <span className="text-charcoal/40 transition-colors group-hover:text-lavender">
                      {item.icon}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-charcoal/10 pt-8 text-sm text-charcoal/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Blissora. All rights reserved.</p>

          <p className="flex items-center gap-1.5 text-xs text-charcoal/50">
            Designed and crafted with
            <svg
              className="h-3.5 w-3.5 text-lavender"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                clipRule="evenodd"
              />
            </svg>
            <span className="sr-only">Love</span> by
            <span className="font-semibold text-charcoal/80">
              Chaitanya More
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
