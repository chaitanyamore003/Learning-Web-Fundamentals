import { forwardRef } from "react";

const Input = forwardRef(function Input(
  { label, error, hint, id, type = "text", className = "", ...props },
  ref,
) {
  const inputId = id || props.name;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(error);

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-charcoal"
        >
          {label}
        </label>
      )}

      <input
        ref={ref}
        id={inputId}
        type={type}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? errorId : undefined}
        className={[
          "w-full rounded-lg bg-white px-3.5 py-2.5 text-base text-charcoal",
          "placeholder:text-charcoal/40 transition-colors",
          hasError
            ? "border border-charcoal/40"
            : "border border-charcoal/15 focus:border-lavender",
        ].join(" ")}
        {...props}
      />

      {hasError && (
        <p
          id={errorId}
          className="mt-1.5 flex items-start gap-1.5 text-sm text-charcoal/80"
        >
          <WarningIcon />
          <span>{error}</span>
        </p>
      )}

      {!hasError && hint && (
        <p className="mt-1.5 text-sm text-charcoal/60">{hint}</p>
      )}
    </div>
  );
});

export default Input;

function WarningIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className="mt-0.5 h-4 w-4 shrink-0 text-charcoal/60"
      aria-hidden="true"
    >
      <path
        d="M8 2.5L14.5 14H1.5L8 2.5z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M8 6.5v3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="8" cy="11.8" r="0.7" fill="currentColor" />
    </svg>
  );
}
