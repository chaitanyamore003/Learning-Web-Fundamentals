import { useEffect, useState } from "react";

const SESSION_KEY = "blissora_preloader_seen";
const HOLD_DURATION_MS = 2500;
const FADE_DURATION_MS = 950;

function shouldShowPreloader() {
  if (typeof window === "undefined") return false;
  try {
    if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
      return false;
    }
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export default function LandingPreloader() {
  const [visible, setVisible] = useState(shouldShowPreloader);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return undefined;

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage access failures in restricted environments
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, HOLD_DURATION_MS);

    const unmountTimer = window.setTimeout(() => {
      setVisible(false);
    }, HOLD_DURATION_MS + FADE_DURATION_MS);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Blissora"
      className={[
        "fixed inset-0 z-50 flex flex-col items-center justify-center bg-cream px-6 transition-all duration-[950ms] ease-out",
        exiting ? "pointer-events-none scale-[1.02] opacity-0" : "opacity-100",
      ].join(" ")}
    >
      {/* Ambient soft lavender glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-lavender/15 blur-3xl animate-preloader-pulse"
      />

      <div className="relative flex flex-col items-center">
        {/* Blissora emblem with soft halo */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-lavender/15 blur-md animate-preloader-pulse"
          />

          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white p-1.5 shadow-lg ring-1 ring-charcoal/10 animate-preloader-logo">
            <img
              src="/BlissoraLogo.png"
              alt="Blissora"
              className="h-full w-full rounded-full"
            />
          </div>
        </div>

        {/* Wordmark & tagline */}
        <div className="mt-5 text-center animate-fade-in-up">
          <p className="font-serif text-3xl font-bold tracking-tight text-charcoal">
            Blissora
          </p>
          <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.22em] text-charcoal/50">
            A little bliss, a lot of beauty
          </p>
        </div>

        {/* Animated loading bar below logo */}
        <div
          aria-hidden="true"
          className="relative mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-charcoal/10"
        >
          <div className="relative h-full w-full overflow-hidden rounded-full bg-lavender animate-preloader-progress">
            <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-preloader-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
