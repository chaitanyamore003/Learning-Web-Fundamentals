import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import { api, getErrorInfo, parseValidationError } from "../../api/client.api";

import { useToast } from "../../context/ToastContext";

import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Input from "../../components/shared/Input";
import FormError from "../../components/auth/FormError";

const REGISTER_FIELDS = new Set(["name", "email", "phone", "password"]);

const BOOKING_PATHS = new Set(["/booking", "/booking/confirmation"]);

export default function RegisterPage() {
  const { showToast } = useToast();

  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from;
  const isBookingFlow = BOOKING_PATHS.has(from?.pathname);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  async function onSubmit(values) {
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      };

      const phone = values.phone?.trim();

      if (phone) {
        payload.phone = phone;
      }

      // The backend automatically assigns the CUSTOMER role.
      await api.post("/auth/register", payload);

      showToast(
        isBookingFlow
          ? "Account created. Sign in to continue your booking."
          : "Account created. Please sign in.",
        "success",
      );

      // Preserve the intended destination after registration.
      navigate("/login", {
        replace: true,
        state: {
          email: payload.email,
          from,
        },
      });
    } catch (error) {
      const info = getErrorInfo(error);

      if (info.errorCode === "USER_EXISTS") {
        setError(
          "email",
          {
            message: "An account with this email already exists.",
          },
          { shouldFocus: true },
        );
      } else if (info.errorCode === "VALIDATION_ERROR") {
        const { fields, formError } = parseValidationError(info.message);

        const rootMessages = formError ? [formError] : [];

        Object.entries(fields).forEach(([field, message]) => {
          if (REGISTER_FIELDS.has(field)) {
            setError(field, {
              type: "server",
              message,
            });
          } else {
            rootMessages.push(message);
          }
        });

        if (rootMessages.length) {
          setError("root", {
            message: rootMessages.join(" "),
          });
        } else if (!Object.keys(fields).length) {
          setError("root", {
            message: info.message,
          });
        }
      } else {
        showToast(info.message, "error");
      }
    }
  }

  return (
    <div
      className="
        mx-auto flex min-h-[65vh] w-full max-w-[460px]
        flex-col justify-center px-4 pb-12 pt-6
        sm:px-6
      "
    >
      <Card className="rounded-panel border border-line bg-surface p-6 shadow-soft sm:p-8">
        <h1 className="font-display text-3xl font-bold tracking-headline text-ink">
          Create your account
        </h1>

        <p className="mt-2 text-sm text-muted">
          {isBookingFlow
            ? "Create your Blissora account to continue your appointment."
            : "Enter your details to get started."}
        </p>

        {/* Booking context */}
        {isBookingFlow && (
          <div
            className="
              mt-5 flex items-start gap-3 rounded-xl
              border border-brand-accent/30
              bg-brand-soft p-4
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-brand"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
              <path d="m9 15 2 2 4-4" />
            </svg>

            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-semibold text-brand">
                Your booking selections are saved
              </p>

              <p className="text-xs leading-5 text-muted">
                Create your account and sign in to return to your selected
                treatment, professional and time. Availability will be checked
                again before booking.
              </p>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-5"
          noValidate
        >
          <Input
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            error={errors.name?.message}
            {...register("name", {
              required: "Name is required.",
              setValueAs: (value) => value.trim(),
            })}
          />

          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email", {
              required: "Email is required.",
              setValueAs: (value) => value.trim(),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address.",
              },
            })}
          />

          <Input
            label="Phone number (optional)"
            type="tel"
            autoComplete="tel"
            placeholder="Enter your phone number"
            error={errors.phone?.message}
            {...register("phone")}
          />

          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required.",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters.",
              },
            })}
          />

          {errors.root?.message && <FormError message={errors.root.message} />}

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            Create account
          </Button>
        </form>

        <p className="mt-6 border-t border-line pt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from }}
            className="font-semibold text-brand hover:underline"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
