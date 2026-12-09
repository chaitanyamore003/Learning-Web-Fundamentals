import { useEffect, useState } from "react";

const SESSION_KEY = "blissora_preloader_seen";

const HOLD_DURATION_MS = 2000;
const FADE_DURATION_MS = 1000;

function shouldShowPreloader() {
  if (typeof window === "undefined") return false;

  try {
    const alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;

    return !alreadySeen && !reducedMotion;
  } catch {
    return false;
  }
}

export default function LandingPreloader() {
  const [visible, setVisible] = useState(shouldShowPreloader);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Continue gracefully if session storage is unavailable.
    }

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, HOLD_DURATION_MS);

    const removeTimer = window.setTimeout(() => {
      setVisible(false);
    }, HOLD_DURATION_MS + FADE_DURATION_MS);

    // Never make users wait unnecessarily.
    function dismissPreloader() {
      setVisible(false);
    }

    const motionPreference = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    );

    function handleMotionChange(event) {
      if (event.matches) {
        dismissPreloader();
      }
    }

    window.addEventListener("pointerdown", dismissPreloader, true);

    window.addEventListener("keydown", dismissPreloader, true);

    document.addEventListener("focusin", dismissPreloader, true);

    window.addEventListener("scroll", dismissPreloader, true);

    motionPreference?.addEventListener?.("change", handleMotionChange);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);

      window.removeEventListener("pointerdown", dismissPreloader, true);

      window.removeEventListener("keydown", dismissPreloader, true);

      document.removeEventListener("focusin", dismissPreloader, true);

      window.removeEventListener("scroll", dismissPreloader, true);

      motionPreference?.removeEventListener?.("change", handleMotionChange);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={[
        "pointer-events-none fixed inset-0 z-50",
        "flex select-none items-center justify-center",
        "overflow-hidden bg-canvas px-6",
        "transition-opacity duration-300 ease-out",
        "motion-reduce:transition-none",
        exiting ? "opacity-0" : "opacity-100",
      ].join(" ")}
    >
      {/* Minimal editorial framing */}
      <div
        className="
          absolute inset-x-0 top-0
          mx-auto flex max-w-[90rem]
          items-center justify-between
          px-6 py-8 sm:px-10 sm:py-10
        "
      >
        <span
          className="
            text-[10px] font-medium uppercase
            tracking-eyebrow text-muted
          "
        >
          Beauty &amp; wellness
        </span>

        <span
          className="
            text-[10px] font-semibold uppercase
            tracking-eyebrow text-brand
          "
        >
          Blissora
        </span>
      </div>

      {/* Central brand identity */}
      <div className="relative flex flex-col items-center text-center">
        {/* Brand emblem */}
        <div
          className="
            flex h-20 w-20 items-center
            justify-center rounded-full
            border border-line bg-surface
            p-2 sm:h-24 sm:w-24
          "
        >
          <img
            src="/BlissoraLogo.png"
            alt=""
            width={80}
            height={80}
            fetchPriority="high"
            className="
              h-full w-full rounded-full
              object-contain
            "
          />
        </div>

        {/* Wordmark */}
        <div className="mt-6">
          <p
            className="
              font-display text-[40px]
              font-extrabold leading-none
              tracking-[-0.06em] text-ink
              sm:text-[48px]
            "
          >
            Blissora
            <span className="text-brand">.</span>
          </p>

          <p
            className="
              mt-4 font-editorial text-2xl
              font-medium italic leading-tight
              text-brand sm:text-[28px]
            "
          >
            A little time for yourself.
          </p>
        </div>

        {/* Understated brand accent */}
        <div className="mt-8 flex items-center gap-2">
          <span className="h-px w-9 bg-brand-accent/60" />

          <span
            className="
              h-1.5 w-1.5 rotate-45
              rounded-[1px] bg-brand
            "
          />

          <span className="h-px w-9 bg-brand-accent/60" />
        </div>
      </div>

      {/* Bottom editorial signature */}
      <div
        className="
          absolute inset-x-0 bottom-0
          mx-auto max-w-[90rem]
          px-6 pb-8 sm:px-10 sm:pb-10
        "
      >
        <div
          className="
            flex items-center justify-between
            gap-4 border-t border-line pt-5
          "
        >
          <span
            className="
              text-[10px] font-medium uppercase
              tracking-eyebrow text-muted
            "
          >
            The art of self-care
          </span>

          <span
            className="
              text-[10px] font-medium uppercase
              tracking-eyebrow text-muted
            "
          >
            On your terms.
          </span>
        </div>
      </div>
    </div>
  );
}
