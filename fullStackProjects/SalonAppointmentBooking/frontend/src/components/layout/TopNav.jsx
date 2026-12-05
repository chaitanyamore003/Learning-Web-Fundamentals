import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function TopNav() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/5 bg-cream/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 font-serif font-bold tracking-tight text-2xl leading-none text-charcoal transition-opacity hover:opacity-80"
        >
          <img
            src="/BlissoraLogo.png"
            alt=""
            className="h-8 w-8 shrink-0 rounded-full"
          />
          <span>Blissora</span>
        </Link>

        {/* Right side */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {user ? (
            <>
              <Link
                to="/account"
                className="hidden sm:inline truncate max-w-[10rem] px-2 text-sm text-charcoal/60 transition-colors hover:text-charcoal"
                title={user.name}
              >
                {user.name}
              </Link>
              <NavTextLink to="/account/profile" hideOn="md">
                Profile
              </NavTextLink>
              <NavTextLink to="/account/password" hideOn="md">
                Password
              </NavTextLink>
              <button
                type="button"
                onClick={logout}
                className="ml-1 rounded-lg border border-charcoal/15 bg-white px-3 py-1.5 text-sm font-medium text-charcoal transition-colors hover:bg-charcoal/5"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavTextLink to="/login">Login</NavTextLink>
              <Link
                to="/register"
                className="rounded-lg bg-lavender px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-lavender/90"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function NavTextLink({ to, children, hideOn }) {
  // hideOn="md" → hidden below md, visible md+. Used to progressively
  // collapse the authenticated nav on small screens.
  const visibility = hideOn === "md" ? "hidden md:inline-flex" : "inline-flex";

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          visibility,
          "items-center rounded-lg px-2 py-1.5 text-sm transition-colors",
          isActive ? "text-charcoal" : "text-charcoal/60 hover:text-charcoal",
        ].join(" ")
      }
    >
      {children}
    </NavLink>
  );
}
