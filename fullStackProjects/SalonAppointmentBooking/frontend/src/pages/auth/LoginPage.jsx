import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorInfo, parseValidationError } from "../../api/client";
import { getRoleHome } from "../../routes/rolePaths";

import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Input from "../../components/shared/Input";
import FormError from "../../components/auth/FormError";

const SHARED_ACCOUNT_PATHS = new Set([
  "/account",
  "/account/profile",
  "/account/password",
]);

function getLoginDestination(role, from) {
  const defaultPath = getRoleHome(role);

  if (!from || typeof from.pathname !== "string") {
    return defaultPath;
  }

  const allowed =
    SHARED_ACCOUNT_PATHS.has(from.pathname) || from.pathname === defaultPath;

  if (!allowed) return defaultPath;

  return {
    pathname: from.pathname,
    search:
      typeof from.search === "string" && from.search.startsWith("?")
        ? from.search
        : "",
    hash:
      typeof from.hash === "string" && from.hash.startsWith("#")
        ? from.hash
        : "",
  };
}

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();

  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from;
  const prefillEmail = location.state?.email || "";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: prefillEmail,
      password: "",
    },
  });

  async function onSubmit(values) {
    try {
      const user = await login(values.email.trim(), values.password);

      navigate(getLoginDestination(user.role, from), {
        replace: true,
      });
    } catch (error) {
      const info = getErrorInfo(error);

      if (info.errorCode === "VALIDATION_ERROR") {
        const { fields, formError } = parseValidationError(info.message);
        const rootMessages = formError ? [formError] : [];

        Object.entries(fields).forEach(([field, message]) => {
          if (field === "email" || field === "password") {
            setError(field, { type: "server", message });
          } else {
            rootMessages.push(message);
          }
        });

        if (rootMessages.length) {
          setError("root", {
            message: rootMessages.join(" "),
          });
        } else if (!Object.keys(fields).length) {
          setError("root", { message: info.message });
        }
      } else if (info.errorCode === "INVALID_CREDENTIALS") {
        setError("root", {
          message: "Invalid email or password.",
        });
      } else if (info.errorCode === "ACCOUNT_DISABLED") {
        setError("root", {
          message: "Your account has been disabled.",
        });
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
          Welcome back
        </h1>

        <p className="mt-2 text-sm text-muted">
          Sign in to your Blissora account.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-5"
          noValidate
        >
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
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required.",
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
            Sign in
          </Button>
        </form>

        <p className="mt-6 border-t border-line pt-6 text-center text-sm text-muted">
          New to Blissora?{" "}
          <Link
            to="/register"
            state={{ from }}
            className="font-semibold text-brand hover:underline"
          >
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
