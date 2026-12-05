import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { api, getErrorInfo, parseValidationError } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Input from "../../components/shared/Input";
import FormError from "../../components/auth/FormError";

export default function RegisterPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: "", email: "", phone: "", password: "" },
  });

  const onSubmit = async (values) => {
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      };
      const phone = values.phone?.trim();
      if (phone) payload.phone = phone;

      await api.post("/auth/register", payload);

      showToast("Account created. Please sign in.", "success");
      // /auth/register doesn't return tokens, so we send them to login and
      // prefill their email — one less thing to type.
      navigate("/login", {
        state: { email: values.email.trim() },
        replace: true,
      });
    } catch (err) {
      const info = getErrorInfo(err);
      if (info.errorCode === "USER_EXISTS") {
        setError("email", {
          message: "An account with this email already exists.",
        });
      } else if (info.errorCode === "VALIDATION_ERROR") {
        const { fields, formError } = parseValidationError(info.message);
        if (formError) setError("root", { message: formError });
        Object.entries(fields).forEach(([field, msg]) =>
          setError(field, { message: msg }),
        );
      } else {
        showToast(info.message, "error");
      }
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-12">
      <Card className="border border-charcoal/10 p-8">
        <h1 className="font-serif font-bold tracking-tight text-3xl text-charcoal">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-charcoal/60">
          Begin your journey to self-care.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-5"
          noValidate
        >
          <Input
            label="Name"
            autoComplete="name"
            placeholder="Your name"
            error={errors.name?.message}
            {...register("name", { required: "Name is required." })}
          />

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
            label="Phone"
            type="tel"
            autoComplete="tel"
            placeholder="Optional"
            hint="Optional — we'll only use this for booking reminders."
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
                message: "Must be at least 6 characters.",
              },
            })}
          />

          {errors.root && <FormError message={errors.root.message} />}

          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal/60">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-lavender hover:underline"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
