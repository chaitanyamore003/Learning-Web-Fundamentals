import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { api, getErrorInfo, parseValidationError } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Input from "../../components/shared/Input";
import FormError from "../../components/auth/FormError";

export default function ProfilePage() {
  const { setUser, logout } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: { name: "", phone: "" } });

  // Spec §6: always fetch /users/me on mount — context could be stale after
  // a page refresh or a prior session.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get("/users/me");
        if (cancelled) return;
        const me = res.data.data;
        setUser(me);
        reset({ name: me.name || "", phone: me.phone || "" });
      } catch (err) {
        if (cancelled) return;
        const info = getErrorInfo(err);
        if (info.errorCode === "USER_NOT_FOUND") {
          showToast("Session expired.", "error");
          logout();
          return;
        }
        // 401s are already handled by the interceptor; anything else is a
        // genuine load failure. Surface it as a reload prompt.
        if (info.status !== 401) showToast(info.message, "error");
        setLoadFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reset, setUser, showToast, logout]);

  const onSubmit = async (values) => {
    try {
      const res = await api.patch("/users/me", {
        name: values.name.trim(),
        phone: values.phone.trim(),
      });
      const me = res.data.data;
      setUser(me);
      reset({ name: me.name || "", phone: me.phone || "" });
      showToast("Profile updated", "success");
    } catch (err) {
      const info = getErrorInfo(err);
      if (info.errorCode === "VALIDATION_ERROR") {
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
      <h1 className="font-serif font-bold tracking-tight text-2xl text-charcoal">Profile</h1>
      <p className="mt-1 text-sm text-charcoal/60">
        Update your personal details.
      </p>

      <Card className="mt-6 border border-charcoal/10 p-6 sm:p-8">
        {loading ? (
          <ProfileSkeleton />
        ) : loadFailed ? (
          <p className="text-sm text-charcoal/60">
            We couldn't load your profile. Please refresh the page to try again.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <Input
              label="Name"
              autoComplete="name"
              error={errors.name?.message}
              {...register("name", { required: "Name is required." })}
            />
            <Input
              label="Phone"
              type="tel"
              autoComplete="tel"
              hint="Optional — we'll only use this for booking reminders."
              error={errors.phone?.message}
              {...register("phone")}
            />

            {errors.root && <FormError message={errors.root.message} />}

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                Save changes
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i} className="animate-pulse">
          <div className="mb-1.5 h-3 w-16 rounded bg-charcoal/10" />
          <div className="h-10 w-full rounded-lg bg-charcoal/5" />
        </div>
      ))}
      <div className="flex justify-end pt-2">
        <div className="h-9 w-32 animate-pulse rounded-lg bg-charcoal/5" />
      </div>
    </div>
  );
}
