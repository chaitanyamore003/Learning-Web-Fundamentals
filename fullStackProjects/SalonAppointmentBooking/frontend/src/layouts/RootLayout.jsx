import { Link, Outlet } from "react-router-dom";
import TopNav from "../components/ui/TopNav";

const FOOTER_COLUMNS = [
  {
    heading: "Company",
    links: [
      { label: "About", to: "/#features" },
      { label: "Careers", to: "/#categories" },
      { label: "Press", to: "/#faq" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Help Center", to: "/#faq" },
      { label: "Contact", to: "/login" },
      { label: "FAQs", to: "/#faq" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", to: "/#faq" },
      { label: "Terms of Service", to: "/#faq" },
    ],
  },
];

export default function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <TopNav />

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-charcoal/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Column 1: Brand + tagline */}
            <div>
              <Link
                to="/"
                className="font-serif text-2xl font-bold tracking-tight text-charcoal transition-opacity hover:opacity-80"
              >
                Blissora
              </Link>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-charcoal/60">
                A little bliss, a lot of beauty. Modern salon, spa, and wellness
                booking built for calm everyday care.
              </p>
            </div>

            {/* Columns 2-4: Company, Support, Legal */}
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h2 className="font-serif text-sm font-bold tracking-tight text-charcoal">
                  {col.heading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((item) => (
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
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-charcoal/10 pt-8 text-sm text-charcoal/60 sm:flex-row">
            <p>© {new Date().getFullYear()} Blissora. All rights reserved.</p>
            <p className="text-xs text-charcoal/50">
              Crafted for calm salon &amp; studio scheduling.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
