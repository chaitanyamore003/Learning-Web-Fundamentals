import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorInfo, parseValidationError } from "../../api/client";
import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Input from "../../components/shared/Input";
import FormError from "../../components/auth/FormError";

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/account";
  const prefillEmail = location.state?.email || "";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: prefillEmail, password: "" } });

  const onSubmit = async (values) => {
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      const info = getErrorInfo(err);
      if (info.errorCode === "VALIDATION_ERROR") {
        const { fields, formError } = parseValidationError(info.message);
        if (formError) setError("root", { message: formError });
        Object.entries(fields).forEach(([field, msg]) =>
          setError(field, { message: msg }),
        );
      } else if (info.errorCode === "INVALID_CREDENTIALS") {
        setError("root", { message: "Invalid email or password." });
      } else if (info.errorCode === "ACCOUNT_DISABLED") {
        showToast("Your account has been disabled.", "error");
      } else {
        showToast(info.message, "error");
      }
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-12">
      <Card className="border border-charcoal/10 p-8">
        <h1 className="font-serif font-bold tracking-tight text-3xl text-charcoal">Welcome back</h1>
        <p className="mt-2 text-sm text-charcoal/60">
          Sign in to manage your appointments.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-5"
          noValidate
        >
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email", {
              required: "Email is required.",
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
            placeholder="Your password"
            error={errors.password?.message}
            {...register("password", { required: "Password is required." })}
          />

          {errors.root && <FormError message={errors.root.message} />}

          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal/60">
          New to Blissora?{" "}
          <Link
            to="/register"
            className="font-medium text-lavender hover:underline"
          >
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
