import { useForm } from "react-hook-form";
import { api, getErrorInfo, parseValidationError } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Input from "../../components/shared/Input";
import FormError from "../../components/auth/FormError";

export default function PasswordPage() {
  const { logout } = useAuth();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values) => {
    // Spec §6: never hit the API if new ≠ confirm.
    if (values.newPassword !== values.confirmPassword) {
      setError("confirmPassword", { message: "Passwords do not match." });
      return;
    }

    try {
      await api.patch("/users/me/password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      // Spec §5: backend revokes all sessions on password change. Toast,
      // clear auth, redirect to /login. Do not skip — the current tokens
      // are now dead.
      showToast("Password changed. Please log in again.", "success");
      await logout();
    } catch (err) {
      const info = getErrorInfo(err);
      if (info.errorCode === "INVALID_CREDENTIALS") {
        setError("currentPassword", {
          message: "Current password is incorrect.",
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
    <div>
      <h1 className="font-serif font-bold tracking-tight text-2xl text-charcoal">Password</h1>
      <p className="mt-1 text-sm text-charcoal/60">
        Choose a new password. You'll be signed out of all devices.
      </p>

      <Card className="mt-6 border border-charcoal/10 p-6 sm:p-8">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register("currentPassword", {
              required: "Current password is required.",
            })}
          />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            hint="At least 6 characters."
            error={errors.newPassword?.message}
            {...register("newPassword", {
              required: "New password is required.",
              minLength: {
                value: 6,
                message: "Must be at least 6 characters.",
              },
            })}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Please confirm your new password.",
            })}
          />

          {errors.root && <FormError message={errors.root.message} />}

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={isSubmitting}>
              Change password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
