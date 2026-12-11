import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getRoleHome } from "../../routes/rolePaths";
import Card from "../../components/shared/Card";
import BrandIcon from "../../components/brand/BrandIcon";

const ROLE_CONTENT = {
  CUSTOMER: {
    label: "Customer",
    description:
      "Manage your account details and explore treatments for your next visit.",
    actionLabel: "Explore treatments",
    actionTo: "/#categories",
  },
  STAFF: {
    label: "Staff",
    description:
      "Manage your personal details and continue to your staff workspace.",
    actionLabel: "Open staff workspace",
    actionTo: getRoleHome("STAFF"),
  },
  ADMIN: {
    label: "Administrator",
    description:
      "Manage your personal details and continue to salon administration.",
    actionLabel: "Open admin workspace",
    actionTo: getRoleHome("ADMIN"),
  },
};

const ACCOUNT_ACTIONS = [
  {
    to: "/account/profile",
    icon: "user",
    title: "Personal details",
    description: "Update your name and phone number.",
  },
  {
    to: "/account/password",
    icon: "lock",
    title: "Password & security",
    description: "Change the password you use to sign in.",
  },
];

export default function AccountPage() {
  const { user } = useAuth();

  // RequireAuth handles session loading and unauthenticated visitors.
  if (!user) return null;

  const fullName = user.name?.trim() || "";
  const firstName = fullName.split(/\s+/)[0];

  const content = ROLE_CONTENT[user.role] || {
    label: "Account",
    description: "Manage your personal details and account security.",
  };

  return (
    <section
      aria-labelledby="account-overview-title"
      className="flex min-w-0 flex-col gap-7"
    >
      {/* Page introduction and role-specific destination */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h1
            id="account-overview-title"
            className="
              break-words font-display
              !text-2xl !font-bold !leading-tight
              !tracking-tight text-ink sm:!text-3xl
            "
          >
            {firstName ? `Hello, ${firstName}.` : "Account overview"}
          </h1>

          <p className="max-w-lg text-sm leading-6 text-muted">
            {content.description}
          </p>
        </div>

        {content.actionTo && (
          <Link
            to={content.actionTo}
            className="
              bl-btn bl-btn-primary
              shrink-0 self-start
              !min-h-[44px] !rounded-xl
              !px-4 !py-2.5 !text-sm
              motion-reduce:transition-none
            "
          >
            {content.actionLabel}

            <span aria-hidden="true">
              <BrandIcon name="arrow" size={17} />
            </span>
          </Link>
        )}
      </header>

      {/* Details already available in the authenticated session */}
      <Card
        className="
          flex flex-col gap-5
          rounded-card border border-line
          bg-surface p-5 shadow-soft sm:p-6
        "
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            className="
              font-display !text-base
              !font-bold !tracking-tight text-ink
            "
          >
            Account details
          </h2>

          <span
            className="
              inline-flex items-center rounded-full
              border border-brand-accent/40
              bg-brand-soft px-3 py-1
              text-xs font-semibold text-brand
            "
          >
            {content.label}
            <span className="sr-only"> account</span>
          </span>
        </div>

        <dl className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1.5">
            <dt className="text-xs font-medium text-muted">Full name</dt>

            <dd className="break-words text-sm font-semibold leading-6 text-ink">
              {fullName || "Not available"}
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <dt className="text-xs font-medium text-muted">Email address</dt>

            <dd className="break-words text-sm font-medium leading-6 text-ink">
              {user.email || "Not available"}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Shared settings remain available to every role */}
      <section
        aria-labelledby="account-settings-title"
        className="flex flex-col gap-4"
      >
        <h2
          id="account-settings-title"
          className="
            font-display !text-lg
            !font-bold !tracking-tight text-ink
          "
        >
          Account settings
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {ACCOUNT_ACTIONS.map(({ to, icon, title, description }) => (
            <Link
              key={to}
              to={to}
              className="
                group flex min-w-0 items-start gap-3
                rounded-card border border-line
                bg-surface p-5
                transition-colors duration-200
                hover:border-brand-accent hover:bg-brand-soft/40
                focus-visible:ring-2 focus-visible:ring-brand
                focus-visible:ring-offset-2
                motion-reduce:transition-none
              "
            >
              <span
                aria-hidden="true"
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-xl bg-brand-soft text-brand
                "
              >
                <BrandIcon name={icon} size={20} />
              </span>

              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-display text-sm font-bold leading-6 text-ink">
                  {title}
                </span>

                <span className="text-sm leading-6 text-muted">
                  {description}
                </span>
              </span>

              <span
                aria-hidden="true"
                className="
                  mt-1 shrink-0 text-muted
                  transition-colors group-hover:text-brand
                  motion-reduce:transition-none
                "
              >
                <BrandIcon name="chevron" size={17} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </section>
  );
}
