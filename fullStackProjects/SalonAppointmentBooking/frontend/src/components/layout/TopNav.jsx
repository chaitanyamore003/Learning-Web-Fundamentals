import { useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const PUBLIC_LINKS = [
  { to: "/#categories", label: "Explore treatments" },
  { to: "/#features", label: "How it works" },
];

const ACCOUNT_LINKS = [
  { to: "/account", label: "Overview", end: true },
  { to: "/account/profile", label: "Profile" },
  { to: "/account/password", label: "Password" },
];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4";

const PRIMARY_BUTTON = `
  ${FOCUS}
  inline-flex h-11 items-center justify-center gap-3
  rounded-xl bg-brand px-5
  text-sm font-semibold text-white
  transition-colors hover:bg-brand-hover
  motion-reduce:transition-none
`;

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {name === "arrow" && <path d="M4.5 12h15m-6-6 6 6-6 6" />}

      {name === "menu" && <path d="M4 8h16M4 16h16" />}

      {name === "close" && <path d="m6 6 12 12M18 6 6 18" />}

      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
        </>
      )}

      {name === "logout" && (
        <>
          <path d="M10 17l5-5-5-5M15 12H3" />
          <path d="M13 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" />
        </>
      )}

      {name === "chevron" && <path d="m9 18 6-6-6-6" />}
    </svg>
  );
}

export default function TopNav() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const [openLocation, setOpenLocation] = useState(null);
  const menuButtonRef = useRef(null);

  const menuOpen = openLocation === location.key;

  const accountName = user?.name?.trim() || "My account";

  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  function closeMenu() {
    setOpenLocation(null);
  }

  function handleLogout() {
    closeMenu();
    logout();
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
      menuButtonRef.current?.focus();
    }
  }

  function isSectionActive(to) {
    return location.pathname === "/" && location.hash === to.slice(1);
  }

  return (
    <header
      onKeyDown={handleKeyDown}
      className="
        sticky top-0 z-40
        border-b border-line
        bg-surface font-sans text-ink
      "
    >
      <div
        className="
          mx-auto flex h-16 max-w-[90rem]
          items-center justify-between gap-3
          px-4 sm:px-6
          lg:h-[68px] lg:px-10
        "
      >
        {/* Brand and primary navigation */}
        <div
          className="
            flex h-full min-w-0 items-center
            gap-8 xl:gap-14
          "
        >
          {/* Brand */}
          <Link
            to="/"
            onClick={closeMenu}
            aria-label="Blissora home"
            className={`
              ${FOCUS}
              inline-flex shrink-0 items-center
              gap-2.5 rounded-md
            `}
          >
            <img
              src="/BlissoraLogo.png"
              alt=""
              width={36}
              height={36}
              className="
                h-8 w-8 shrink-0 rounded-full
                object-contain sm:h-9 sm:w-9
              "
            />

            <span
              className="
                font-display text-[23px]
                font-bold leading-none
                tracking-[-0.055em]
                sm:text-[25px]
              "
            >
              Blissora
              <span className="text-brand">.</span>
            </span>
          </Link>

          {/* Desktop primary navigation */}
          <nav
            aria-label="Main navigation"
            className="
              hidden h-full items-center
              gap-7 lg:flex xl:gap-9
            "
          >
            {PUBLIC_LINKS.map(({ to, label }) => {
              const active = isSectionActive(to);

              return (
                <Link
                  key={to}
                  to={to}
                  onClick={closeMenu}
                  aria-current={active ? "location" : undefined}
                  className={[
                    FOCUS,
                    "relative inline-flex h-full items-center",
                    "whitespace-nowrap border-b-2 pt-0.5",
                    "text-sm font-medium transition-colors",
                    "motion-reduce:transition-none",
                    active
                      ? "border-brand text-brand"
                      : "border-transparent text-muted hover:text-ink",
                  ].join(" ")}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop account actions */}
        <nav
          aria-label="Account navigation"
          className="
            hidden min-w-0 shrink-0 items-center
            gap-5 lg:flex
          "
        >
          {user ? (
            <>
              <NavLink
                to="/account"
                title={accountName}
                onClick={closeMenu}
                className={({ isActive }) =>
                  [
                    FOCUS,
                    "inline-flex h-11 items-center gap-2.5",
                    "rounded-lg px-2 text-sm font-semibold",
                    "transition-colors",
                    "motion-reduce:transition-none",
                    isActive ? "text-brand" : "text-ink hover:text-brand",
                  ].join(" ")
                }
              >
                <span
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-full bg-brand-soft
                    text-xs font-bold text-brand
                  "
                >
                  {initials || <Icon name="user" className="h-4 w-4" />}
                </span>

                <span className="max-w-[9rem] truncate">{accountName}</span>
              </NavLink>

              <div className="h-7 w-px bg-line" aria-hidden="true" />

              <button
                type="button"
                onClick={handleLogout}
                className={`
                  ${FOCUS}
                  inline-flex h-11 items-center gap-2
                  rounded-lg text-sm font-medium
                  text-muted transition-colors
                  hover:text-danger
                  motion-reduce:transition-none
                `}
              >
                <Icon name="logout" className="h-4 w-4" />
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                onClick={closeMenu}
                className={({ isActive }) =>
                  [
                    FOCUS,
                    "inline-flex h-11 items-center",
                    "whitespace-nowrap rounded-lg px-2",
                    "text-sm font-semibold transition-colors",
                    "motion-reduce:transition-none",
                    isActive ? "text-brand" : "text-ink hover:text-brand",
                  ].join(" ")
                }
              >
                Sign in
              </NavLink>

              <Link
                to="/register"
                onClick={closeMenu}
                className={PRIMARY_BUTTON}
              >
                Get started
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </>
          )}
        </nav>

        {/* Mobile and tablet actions */}
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          {user ? (
            <Link
              to="/account"
              onClick={closeMenu}
              aria-label="My account"
              className={`
                ${FOCUS}
                flex h-10 w-10 items-center
                justify-center rounded-full
                bg-brand-soft text-xs
                font-bold text-brand
              `}
            >
              {initials || <Icon name="user" className="h-5 w-5" />}
            </Link>
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className={`
                ${FOCUS}
                inline-flex h-11 items-center
                whitespace-nowrap rounded-lg
                px-2 text-sm font-semibold
                text-ink hover:text-brand
                sm:px-3
              `}
            >
              Sign in
            </Link>
          )}

          <button
            ref={menuButtonRef}
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="blissora-mobile-navigation"
            onClick={() => setOpenLocation(menuOpen ? null : location.key)}
            className={`
              ${FOCUS}
              flex h-11 w-11 items-center
              justify-center rounded-lg
              text-ink transition-colors
              hover:bg-brand-soft
              motion-reduce:transition-none
            `}
          >
            <Icon name={menuOpen ? "close" : "menu"} className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Responsive navigation panel */}
      <div
        id="blissora-mobile-navigation"
        className={
          menuOpen
            ? `
              max-h-[calc(100vh-4rem)]
              supports-[height:100dvh]:max-h-[calc(100dvh-4rem)]
              overflow-y-auto border-t border-line
              bg-surface shadow-card lg:hidden
            `
            : "hidden"
        }
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto max-w-2xl px-4 py-5 sm:px-6"
        >
          {/* Discovery */}
          <p
            className="
              mb-3 px-3 text-[11px] font-semibold
              uppercase tracking-eyebrow text-muted
            "
          >
            Discover Blissora
          </p>

          <div className="space-y-1">
            {PUBLIC_LINKS.map(({ to, label }) => {
              const active = isSectionActive(to);

              return (
                <Link
                  key={to}
                  to={to}
                  onClick={closeMenu}
                  aria-current={active ? "location" : undefined}
                  className={[
                    FOCUS,
                    "flex min-h-12 items-center justify-between",
                    "rounded-lg px-3 py-3",
                    "text-sm font-medium transition-colors",
                    "motion-reduce:transition-none",
                    active
                      ? "bg-brand-soft text-brand"
                      : "text-ink hover:bg-canvas",
                  ].join(" ")}
                >
                  {label}

                  <Icon name="chevron" className="h-4 w-4 text-muted" />
                </Link>
              );
            })}
          </div>

          {/* Account navigation */}
          <div className="mt-5 border-t border-line pt-5">
            {user ? (
              <>
                <div className="mb-4 flex items-center gap-3 px-3">
                  <span
                    className="
                      flex h-11 w-11 shrink-0
                      items-center justify-center
                      rounded-full bg-brand-soft
                      text-sm font-bold text-brand
                    "
                  >
                    {initials || <Icon name="user" />}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {accountName}
                    </p>

                    <p className="mt-0.5 text-xs text-muted">
                      Your Blissora account
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  {ACCOUNT_LINKS.map(({ to, label, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        [
                          FOCUS,
                          "flex min-h-12 items-center",
                          "justify-between rounded-lg px-3",
                          "text-sm font-medium transition-colors",
                          "motion-reduce:transition-none",
                          isActive
                            ? "bg-brand-soft text-brand"
                            : "text-ink hover:bg-canvas",
                        ].join(" ")
                      }
                    >
                      {label}

                      <Icon name="chevron" className="h-4 w-4" />
                    </NavLink>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className={`
                    ${FOCUS}
                    mt-4 flex h-12 w-full items-center
                    justify-center gap-2
                    rounded-xl border border-line
                    text-sm font-semibold text-ink
                    transition-colors hover:bg-danger-soft
                    hover:text-danger
                    motion-reduce:transition-none
                  `}
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className={`
                    ${FOCUS}
                    flex h-12 items-center justify-center
                    rounded-xl border border-line
                    text-sm font-semibold text-ink
                    transition-colors hover:bg-canvas
                    motion-reduce:transition-none
                  `}
                >
                  Sign in
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className={`${PRIMARY_BUTTON} !h-12`}
                >
                  Get started
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
