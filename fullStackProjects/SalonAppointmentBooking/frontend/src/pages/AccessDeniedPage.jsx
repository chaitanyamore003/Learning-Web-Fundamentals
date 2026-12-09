import { Link } from "react-router-dom";

const PRIMARY_BUTTON = `
  inline-flex min-h-12 items-center justify-center
  rounded-xl bg-brand px-6 py-3
  text-sm font-semibold text-white
  transition-colors hover:bg-brand-hover
  focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-brand
  focus-visible:ring-offset-2
  motion-reduce:transition-none
`;

const SECONDARY_BUTTON = `
  inline-flex min-h-12 items-center justify-center
  rounded-xl border border-line bg-surface
  px-6 py-3 text-sm font-semibold text-ink
  transition-colors hover:border-brand-accent
  hover:bg-brand-soft hover:text-brand
  focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-brand
  focus-visible:ring-offset-2
  motion-reduce:transition-none
`;

export default function AccessDeniedPage() {
  return (
    <section
      aria-labelledby="access-denied-title"
      className="
        flex min-h-[65vh] items-center
        justify-center bg-canvas
        px-4 py-16 sm:px-6 sm:py-24
      "
    >
      <div className="w-full max-w-lg text-center">
        {/* Security icon */}
        <div
          className="
            mx-auto flex h-20 w-20
            items-center justify-center
            rounded-3xl border border-brand-accent/30
            bg-brand-soft text-brand
          "
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-9 w-9"
            aria-hidden="true"
          >
            <rect x="5" y="10" width="14" height="11" rx="2" />

            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            <path d="M12 14v3" />
          </svg>
        </div>

        {/* Error information */}
        <p
          className="
            mt-8 text-xs font-semibold uppercase
            tracking-eyebrow text-brand
          "
        >
          Error 403 · Restricted access
        </p>

        <h1
          id="access-denied-title"
          className="
            mt-3 font-display text-4xl
            font-bold tracking-headline
            text-ink sm:text-5xl
          "
        >
          Access denied.
        </h1>

        <p
          className="
            mx-auto mt-5 max-w-md
            text-sm leading-7 text-muted
            sm:text-base
          "
        >
          Your account does not have permission to access this section. You can
          return to your account or continue exploring Blissora.
        </p>

        {/* Navigation actions */}
        <div
          className="
            mt-8 flex flex-col justify-center
            gap-3 sm:flex-row
          "
        >
          <Link to="/account" className={PRIMARY_BUTTON}>
            My account
          </Link>

          <Link to="/" className={SECONDARY_BUTTON}>
            Back to home
          </Link>
        </div>

        <div className="mx-auto mt-10 h-px w-16 bg-line" />

        <p className="mt-5 text-xs leading-6 text-muted">
          Access is determined by your account permissions.
        </p>
      </div>
    </section>
  );
}
