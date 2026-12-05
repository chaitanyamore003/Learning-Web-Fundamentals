import { Link } from "react-router-dom";

export default function FloatingBanner() {
  return (
    <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-lg shadow-charcoal/5 sm:flex-row sm:px-6 border border-charcoal/5 animate-fade-in-up delay-300">
        <p className="text-sm font-medium text-charcoal">
          Want to see your upcoming appointments?
        </p>
        <Link
          to="/login"
          className="rounded-lg bg-charcoal px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-charcoal/90"
        >
          Sign in to explore
        </Link>
      </div>
    </div>
  );
}
