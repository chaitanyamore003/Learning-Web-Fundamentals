import { NavLink, Outlet } from "react-router-dom";
import TopNav from "../components/layout/TopNav";

const TABS = [
  { to: "/account", label: "Overview", end: true },
  { to: "/account/profile", label: "Profile" },
  { to: "/account/password", label: "Password" },
];

export default function AccountLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <TopNav />

      {/* Account section tabs — distinct white surface */}
      <div className="border-b border-charcoal/5 bg-white">
        <nav
          aria-label="Account sections"
          className="mx-auto flex max-w-3xl gap-6 px-4 sm:px-6"
        >
          {TABS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  "-mb-px border-b-2 py-3.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-lavender text-charcoal"
                    : "border-transparent text-charcoal/60 hover:text-charcoal hover:border-charcoal/10",
                ].join(" ")
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
