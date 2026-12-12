import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { getRoleHome } from "../../routes/rolePaths";

const PUBLIC_LINKS = [
  { to: "/services", label: "Treatments" },
  { to: "/staff", label: "Professionals" },
  { to: "/#features", label: "How it works" },
];

const ACCOUNT_LINKS = [
  {
    to: "/account",
    label: "Account overview",
    icon: "grid",
    end: true,
  },
  {
    to: "/account/appointments",
    label: "My appointments",
    icon: "calendar",
    customerOnly: true,
  },
  {
    to: "/account/reviews",
    label: "My reviews",
    icon: "star",
    customerOnly: true,
  },
  {
    to: "/account/profile",
    label: "Personal details",
    icon: "user",
  },
  {
    to: "/account/password",
    label: "Password & security",
    icon: "lock",
  },
];

const WORKSPACE_LINKS = {
  STAFF: [
    {
      to: "/staff/dashboard",
      label: "Dashboard",
      icon: "grid",
      end: true,
    },
    {
      to: "/staff/appointments",
      label: "Assigned appointments",
      icon: "calendar",
    },
    {
      to: "/staff/reviews",
      label: "Customer reviews",
      icon: "star",
    },
  ],

  ADMIN: [
    {
      to: "/admin",
      label: "Dashboard",
      icon: "grid",
      end: true,
    },
    {
      to: "/admin/users",
      label: "Manage users",
      icon: "users",
    },
    {
      to: "/admin/services",
      label: "Manage treatments",
      icon: "scissors",
    },
    {
      to: "/admin/staff",
      label: "Manage professionals",
      icon: "workspace",
    },
    {
      to: "/admin/appointments",
      label: "Manage appointments",
      icon: "calendar",
    },
    {
      to: "/admin/scheduling",
      label: "Scheduling",
      icon: "clock",
    },
  ],
};

const ROLE_LABELS = {
  CUSTOMER: "Customer",
  STAFF: "Staff member",
  ADMIN: "Administrator",
};

const STAFF_WORKSPACE_PATHS = WORKSPACE_LINKS.STAFF.map((link) => link.to);

const FOCUS = `
  focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-brand focus-visible:ring-offset-2
`;

const TRANSITION = `
  transition-colors duration-200
  motion-reduce:transition-none
`;

const PRIMARY_BUTTON = `
  ${FOCUS} ${TRANSITION}
  inline-flex min-h-[44px] items-center justify-center
  gap-2.5 rounded-xl bg-brand px-5 py-2.5
  text-sm font-semibold !text-white hover:bg-brand-hover
`;

const SECTION_LABEL = `
  px-3 pb-2 text-[10px] font-semibold
  uppercase tracking-eyebrow text-muted
`;

const ICONS = {
  arrow: <path d="M4.5 12h15m-6-6 6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  down: <path d="m6 9 6 6 6-6" />,
  chevron: <path d="m9 18 6-6-6-6" />,

  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
    </>
  ),

  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
      <path d="M16 5a3.5 3.5 0 0 1 0 7M22 20v-2a5 5 0 0 0-4-4.9" />
    </>
  ),

  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),

  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),

  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
      <path d="m9 15 2 2 4-4" />
    </>
  ),

  star: (
    <path d="m12 3 2.8 5.7 6.3.9-4.55 4.45 1.07 6.3L12 17.4l-5.62 2.95 1.07-6.3L2.9 9.6l6.3-.9L12 3Z" />
  ),

  scissors: (
    <>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="m8.2 8.2 13 13M8.2 15.8 21 3M12 12l2 2" />
    </>
  ),

  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),

  workspace: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 13h18M10 13v2h4v-2" />
    </>
  ),

  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M13 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" />
    </>
  ),
};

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
      {ICONS[name]}
    </svg>
  );
}

// ============================================================
// NAVIGATION HELPERS
// ============================================================

function matchesPath(pathname, path) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function isStaffWorkspace(pathname) {
  return STAFF_WORKSPACE_PATHS.some((path) => matchesPath(pathname, path));
}

function isNavigationActive(to, location) {
  const { pathname, hash } = location;

  if (to.startsWith("/#")) {
    return pathname === "/" && hash === to.slice(1);
  }

  // Public professional discovery is separate from staff workspace.
  if (to === "/staff") {
    return matchesPath(pathname, "/staff") && !isStaffWorkspace(pathname);
  }

  if (to === "/staff/dashboard") {
    return isStaffWorkspace(pathname);
  }

  // Keep the workspace highlighted on every administrator page.
  if (to === "/admin") {
    return matchesPath(pathname, "/admin");
  }

  return matchesPath(pathname, to);
}

// ============================================================
// BRAND AND USER IDENTITY
// ============================================================

function Avatar({ name, large = false }) {
  const initials = (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      aria-hidden="true"
      className={`
        flex shrink-0 items-center justify-center
        rounded-full border border-brand-accent/30
        bg-brand-soft font-bold text-brand
        ${large ? "h-12 w-12 text-sm" : "h-10 w-10 text-xs"}
      `}
    >
      {initials || <Icon name="user" />}
    </span>
  );
}

function NavigationBrand({ onNavigate }) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      aria-label="Blissora home"
      className={`
        ${FOCUS}
        inline-flex w-fit shrink-0 items-center
        gap-2.5 rounded-lg
      `}
    >
      <img
        src={`${import.meta.env.BASE_URL || "/"}BlissoraLogo.png`}
        alt=""
        width={40}
        height={40}
        className="
          h-9 w-9 shrink-0 rounded-full
          object-contain sm:h-10 sm:w-10
        "
      />

      <span
        className="
          font-display text-[24px] font-extrabold
          leading-none tracking-[-0.065em]
          text-ink sm:text-[27px]
        "
      >
        Blissora<span className="text-brand">.</span>
      </span>
    </Link>
  );
}

function AccountIdentity({ user }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={user.name} large />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">
          {user.name || "My account"}
        </p>

        {user.email && (
          <p title={user.email} className="mt-0.5 truncate text-xs text-muted">
            {user.email}
          </p>
        )}

        <p className="mt-1.5 text-xs font-medium text-brand">
          {ROLE_LABELS[user.role] || "Member"}
        </p>
      </div>
    </div>
  );
}

// ============================================================
// MAIN NAVIGATION
// ============================================================

function NavigationLinks({ location, workspace, onNavigate, mobile = false }) {
  const links = workspace ? [...PUBLIC_LINKS, workspace] : PUBLIC_LINKS;

  return links.map(({ to, label, icon }) => {
    const active = isNavigationActive(to, location);

    return (
      <Link
        key={to}
        to={to}
        onClick={onNavigate}
        aria-current={
          active
            ? to.startsWith("/#") || location.pathname !== to
              ? "location"
              : "page"
            : undefined
        }
        className={[
          FOCUS,
          TRANSITION,
          "group relative flex items-center",
          "rounded-xl text-sm font-semibold",

          mobile
            ? "min-h-12 justify-between gap-3 px-3 py-3"
            : "h-10 justify-center whitespace-nowrap px-3 xl:px-4",

          active
            ? "bg-brand-soft !text-brand"
            : "!text-muted hover:bg-brand-soft/70 hover:!text-brand",
        ].join(" ")}
      >
        <span className="flex items-center gap-2">
          {icon && <Icon name={icon} className="h-4 w-4 shrink-0" />}

          {label}
        </span>

        {mobile && (
          <Icon
            name="chevron"
            className="h-4 w-4 shrink-0 text-muted/60 group-hover:text-brand"
          />
        )}
      </Link>
    );
  });
}

// Shared menu links for accounts and role-specific workspaces.
function MenuLinks({ links, onNavigate }) {
  return (
    <div className="space-y-1">
      {links.map(({ to, label, icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              FOCUS,
              TRANSITION,
              "group flex min-h-[44px] items-center gap-3",
              "rounded-lg px-3 py-2.5 text-sm font-medium",

              isActive
                ? "bg-brand-soft !text-brand"
                : "!text-ink hover:bg-canvas hover:!text-brand",
            ].join(" ")
          }
        >
          <Icon name={icon} className="h-[18px] w-[18px] shrink-0" />

          <span className="min-w-0 flex-1">{label}</span>

          <Icon name="chevron" className="h-3.5 w-3.5 shrink-0 text-muted/60" />
        </NavLink>
      ))}
    </div>
  );
}

function AccountLinks({ role, onNavigate }) {
  const links = ACCOUNT_LINKS.filter(
    (link) => !link.customerOnly || role === "CUSTOMER",
  );

  return <MenuLinks links={links} onNavigate={onNavigate} />;
}

function WorkspaceLinks({ role, onNavigate }) {
  const links = WORKSPACE_LINKS[role];

  if (!links?.length) return null;

  return (
    <nav aria-label="Workspace navigation">
      <p className={SECTION_LABEL}>
        {role === "ADMIN" ? "Administrator workspace" : "Staff workspace"}
      </p>

      <MenuLinks links={links} onNavigate={onNavigate} />
    </nav>
  );
}

// ============================================================
// AUTHENTICATION ACTIONS
// ============================================================

function LogoutButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        ${FOCUS} ${TRANSITION}
        flex min-h-[44px] w-full items-center gap-3
        rounded-lg px-3 py-2.5 text-left
        text-sm font-medium text-muted
        hover:bg-danger-soft hover:text-danger
      `}
    >
      <Icon name="logout" className="h-[18px] w-[18px]" />
      Log out
    </button>
  );
}

function GuestActions({ onNavigate, mobile = false }) {
  return (
    <div
      className={
        mobile
          ? "grid gap-3 min-[380px]:grid-cols-2"
          : "flex items-center gap-3"
      }
    >
      <NavLink
        to="/login"
        onClick={onNavigate}
        className={({ isActive }) =>
          [
            FOCUS,
            TRANSITION,
            "inline-flex min-h-[44px] items-center justify-center",
            "whitespace-nowrap rounded-xl border px-4",
            "text-sm font-semibold",

            mobile ? "border-line" : "border-transparent",

            isActive
              ? "bg-brand-soft !text-brand"
              : "!text-ink hover:bg-canvas hover:!text-brand",
          ].join(" ")
        }
      >
        Sign in
      </NavLink>

      <NavLink to="/register" onClick={onNavigate} className={PRIMARY_BUTTON}>
        Get started
        <Icon name="arrow" className="h-4 w-4 shrink-0" />
      </NavLink>
    </div>
  );
}

// ============================================================
// DESKTOP ACCOUNT MENU
// ============================================================

function AccountMenu({ user, menuId, onNavigate, onLogout, open }) {
  const hasWorkspace = Boolean(WORKSPACE_LINKS[user.role]);

  return (
    <div
      id={menuId}
      hidden={!open}
      className="
        absolute right-0 top-full z-50 mt-3
        max-h-[calc(100vh-100px)]
        supports-[height:100dvh]:max-h-[calc(100dvh-100px)]
        w-[300px] overflow-y-auto overscroll-contain
        rounded-[18px] border border-line
        bg-surface p-2 shadow-floating
      "
    >
      <div className="rounded-xl bg-canvas px-3 py-4">
        <AccountIdentity user={user} />
      </div>

      {/* Role-specific workspace navigation */}
      {hasWorkspace && (
        <div className="px-1 pb-2 pt-3">
          <WorkspaceLinks role={user.role} onNavigate={onNavigate} />
        </div>
      )}

      {/* Shared account navigation */}
      <nav
        aria-label="Account navigation"
        className={`
          px-1 pb-1 pt-3
          ${hasWorkspace ? "border-t border-line" : ""}
        `}
      >
        <p className={SECTION_LABEL}>
          {user.role === "CUSTOMER" ? "Your account" : "Account settings"}
        </p>

        <AccountLinks role={user.role} onNavigate={onNavigate} />
      </nav>

      <div className="mt-2 border-t border-line px-1 pt-2">
        <LogoutButton onClick={onLogout} />
      </div>
    </div>
  );
}

// ============================================================
// MAIN TOP NAVIGATION
// ============================================================

export default function TopNav() {
  const { user, loading, logout } = useAuth();
  const location = useLocation();

  const [menuState, setMenuState] = useState(null);

  const headerRef = useRef(null);
  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);
  const mobileButtonRef = useRef(null);

  const accountMenuId = useId();
  const mobileMenuId = useId();

  const openMenu =
    menuState?.locationKey === location.key ? menuState.type : null;

  const accountOpen = openMenu === "account";
  const mobileOpen = openMenu === "mobile";

  const accountName = user?.name?.trim() || "My account";

  const restoringSession = loading && !user;

  const accountActive = matchesPath(location.pathname, "/account");

  const workspace =
    user?.role === "ADMIN" || user?.role === "STAFF"
      ? {
          to: getRoleHome(user.role),

          label: user.role === "ADMIN" ? "Admin workspace" : "Staff dashboard",

          icon: "workspace",
        }
      : null;

  function closeMenu() {
    setMenuState(null);
  }

  function toggleMenu(type) {
    setMenuState(
      openMenu === type ? null : { type, locationKey: location.key },
    );
  }

  function handleLogout() {
    closeMenu();
    void logout();
  }

  function handleKeyDown(event) {
    if (event.key !== "Escape" || !openMenu) return;

    event.preventDefault();
    closeMenu();

    if (accountOpen) {
      accountButtonRef.current?.focus();
    } else {
      mobileButtonRef.current?.focus();
    }
  }

  // Close menus after navigation.
  useEffect(() => {
    setMenuState(null);
  }, [location.key]);

  // Close menus when clicking or focusing outside.
  useEffect(() => {
    if (!openMenu) return;

    function handleOutside(event) {
      const container =
        openMenu === "account" ? accountRef.current : headerRef.current;

      if (!container?.contains(event.target)) {
        setMenuState(null);
      }
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
    };
  }, [openMenu]);

  // Reset menus when crossing the desktop breakpoint.
  useEffect(() => {
    const breakpoint = window.matchMedia("(min-width: 1100px)");

    const handleResize = () => setMenuState(null);

    breakpoint.addEventListener("change", handleResize);

    return () => breakpoint.removeEventListener("change", handleResize);
  }, []);

  return (
    <header
      ref={headerRef}
      onKeyDown={handleKeyDown}
      className="
        sticky top-0 z-40
        border-b border-line bg-surface
        font-sans text-ink
        shadow-[0_2px_12px_rgba(36,33,38,0.03)]
      "
    >
      <div
        className="
          relative mx-auto flex h-[68px] w-full
          max-w-[90rem] items-center justify-between
          gap-3 px-4 sm:px-6
          min-[1100px]:grid
          min-[1100px]:h-[76px]
          min-[1100px]:grid-cols-[auto_minmax(0,1fr)_auto]
          min-[1100px]:gap-5 min-[1100px]:px-8
          xl:gap-6 xl:px-10
        "
      >
        <NavigationBrand onNavigate={closeMenu} />

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="
            hidden min-w-0 items-center justify-center
            gap-1 min-[1100px]:flex xl:gap-2
          "
        >
          <NavigationLinks
            location={location}
            workspace={workspace}
            onNavigate={closeMenu}
          />
        </nav>

        {/* Desktop account controls */}
        <div className="hidden items-center justify-end min-[1100px]:flex">
          {restoringSession ? (
            <div
              role="status"
              aria-label="Restoring session"
              className="
                flex animate-pulse items-center gap-3
                motion-reduce:animate-none
              "
            >
              <div className="h-10 w-10 rounded-full bg-brand-soft" />
              <div className="h-3 w-24 rounded-full bg-line" />
            </div>
          ) : user ? (
            <div ref={accountRef} className="relative">
              <button
                ref={accountButtonRef}
                type="button"
                aria-label={`Account menu for ${accountName}`}
                aria-expanded={accountOpen}
                aria-controls={accountMenuId}
                onClick={() => toggleMenu("account")}
                className={[
                  FOCUS,
                  TRANSITION,
                  "flex min-h-[52px] items-center gap-3",
                  "rounded-xl border py-1.5 pl-2 pr-3.5",

                  accountOpen || accountActive
                    ? "border-brand-accent/60 bg-brand-soft/60"
                    : "border-line bg-surface hover:border-brand-accent hover:bg-canvas",
                ].join(" ")}
              >
                <Avatar name={user.name} />

                <span className="min-w-0 text-left">
                  <span
                    className="
                      block max-w-[110px] truncate
                      text-[13px] font-semibold leading-5
                      text-ink xl:max-w-[155px]
                    "
                  >
                    {accountName}
                  </span>

                  <span className="block text-[11px] leading-4 text-muted">
                    {ROLE_LABELS[user.role] || "My account"}
                  </span>
                </span>

                <Icon
                  name="down"
                  className={[
                    "h-4 w-4 shrink-0 text-muted",
                    "transition-transform duration-200",
                    "motion-reduce:transition-none",
                    accountOpen ? "rotate-180 text-brand" : "",
                  ].join(" ")}
                />
              </button>

              <AccountMenu
                user={user}
                menuId={accountMenuId}
                open={accountOpen}
                onNavigate={closeMenu}
                onLogout={handleLogout}
              />
            </div>
          ) : (
            <GuestActions onNavigate={closeMenu} />
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex shrink-0 items-center gap-2 min-[1100px]:hidden">
          {user ? (
            <Link
              to="/account"
              onClick={closeMenu}
              aria-label="My account"
              className={`${FOCUS} rounded-full`}
            >
              <Avatar name={user.name} />
            </Link>
          ) : restoringSession ? (
            <span
              role="status"
              aria-label="Restoring session"
              className="
                h-10 w-10 animate-pulse rounded-full
                bg-brand-soft motion-reduce:animate-none
              "
            />
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className={`
                ${FOCUS} ${TRANSITION}
                inline-flex min-h-[44px] items-center
                whitespace-nowrap rounded-lg px-2
                text-sm font-semibold !text-ink
                hover:bg-brand-soft hover:!text-brand
              `}
            >
              Sign in
            </Link>
          )}

          <button
            ref={mobileButtonRef}
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
            onClick={() => toggleMenu("mobile")}
            className={[
              FOCUS,
              TRANSITION,
              "flex h-11 w-11 items-center justify-center",
              "rounded-xl border",

              mobileOpen
                ? "border-brand-accent bg-brand-soft text-brand"
                : "border-line bg-surface text-ink hover:bg-brand-soft",
            ].join(" ")}
          >
            <Icon
              name={mobileOpen ? "close" : "menu"}
              className="h-[22px] w-[22px]"
            />
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      <div
        id={mobileMenuId}
        hidden={!mobileOpen}
        className="
          absolute inset-x-0 top-full
          max-h-[calc(100vh-68px)]
          supports-[height:100dvh]:max-h-[calc(100dvh-68px)]
          overflow-y-auto overscroll-contain
          border-t border-line bg-surface
          shadow-floating min-[1100px]:hidden
        "
      >
        <div className="mx-auto max-w-xl space-y-5 p-4 sm:p-6">
          {/* User identity */}
          {user && (
            <div
              className="
                rounded-xl border border-line
                bg-canvas p-4
              "
            >
              <AccountIdentity user={user} />
            </div>
          )}

          {/* Workspace navigation */}
          {user && workspace && (
            <div className="border-b border-line pb-4">
              <WorkspaceLinks role={user.role} onNavigate={closeMenu} />
            </div>
          )}

          {/* Public navigation */}
          <nav aria-label="Mobile discovery navigation">
            <p className={SECTION_LABEL}>Discover</p>

            <div className="space-y-1">
              <NavigationLinks
                location={location}
                onNavigate={closeMenu}
                mobile
              />
            </div>
          </nav>

          {/* Authenticated mobile account navigation */}
          <div className="border-t border-line pt-5">
            {user ? (
              <>
                <nav aria-label="Mobile account navigation">
                  <p className={SECTION_LABEL}>
                    {user.role === "CUSTOMER"
                      ? "Your account"
                      : "Account settings"}
                  </p>

                  <AccountLinks role={user.role} onNavigate={closeMenu} />
                </nav>

                <div className="mt-4 border-t border-line pt-3">
                  <LogoutButton onClick={handleLogout} />
                </div>
              </>
            ) : restoringSession ? (
              <p className="px-3 py-2 text-sm text-muted">
                Restoring your session…
              </p>
            ) : (
              <GuestActions onNavigate={closeMenu} mobile />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
