import { Link, Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="flex w-full min-w-0 flex-col">
      {/* Back to home */}
      <div className="mx-auto w-full max-w-[460px] px-4 pt-6 sm:px-6">
        <Link
          to="/"
          className="
            group inline-flex items-center gap-2
            rounded-xl border border-line bg-surface
            px-4 py-2.5 text-sm font-medium text-ink
            transition-colors duration-200
            hover:border-brand-accent
            hover:bg-brand-soft hover:text-brand
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-brand
            focus-visible:ring-offset-2
            motion-reduce:transition-none
          "
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="
              h-4 w-4 transition-transform duration-200
              group-hover:-translate-x-0.5
              motion-reduce:transform-none
              motion-reduce:transition-none
            "
            aria-hidden="true"
          >
            <path d="m12 19-7-7 7-7M5 12h14" />
          </svg>
          Back to home
        </Link>
      </div>

      {/* Login or registration form */}
      <Outlet />
    </div>
  );
}
