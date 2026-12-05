import { forwardRef } from "react";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const VARIANTS = {
  primary: "bg-lavender text-white hover:bg-lavender/90",
  secondary:
    "bg-white text-charcoal border border-charcoal/20 hover:bg-charcoal/5",
  ghost: "bg-transparent text-charcoal hover:bg-charcoal/5",
};

const SIZES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    type = "button",
    loading = false,
    fullWidth = false,
    className = "",
    children,
    disabled,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        BASE,
        VARIANTS[variant],
        SIZES[size],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {loading && <ButtonSpinner variant={variant} />}
      {children}
    </button>
  );
});

export default Button;

function ButtonSpinner({ variant }) {
  const tone =
    variant === "primary"
      ? "border-white/30 border-t-white"
      : "border-charcoal/20 border-t-charcoal/60";
  return (
    <span
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 rounded-full border-2 animate-spin ${tone}`}
    />
  );
}
