import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import AccessDeniedPage from "../AccessDeniedPage";

const WORKSPACES = {
  ADMIN: {
    label: "Administration",
    title: "Admin workspace",
    description:
      "Manage Blissora's treatments, professionals, appointments and business operations.",
    status: "Service management is the next module to be integrated.",
    features: [
      {
        title: "Service management",
        description: "Create and manage salon treatments.",
      },
      {
        title: "Staff management",
        description: "Manage professionals and service assignments.",
      },
      {
        title: "Business overview",
        description: "Monitor appointments and business performance.",
      },
    ],
  },

  STAFF: {
    label: "Professional workspace",
    title: "Staff dashboard",
    description:
      "Manage your professional profile, working schedule and assigned appointments.",
    status: "Staff management and scheduling are currently under development.",
    features: [
      {
        title: "Professional profile",
        description: "Manage your professional information.",
      },
      {
        title: "Your schedule",
        description: "View working hours and availability.",
      },
      {
        title: "Appointments",
        description: "View and manage assigned appointments.",
      },
    ],
  },
};

const PRIMARY_BUTTON = `
  inline-flex min-h-12 items-center justify-center
  rounded-xl bg-brand px-5 py-3
  text-sm font-semibold text-white
  transition-colors hover:bg-brand-hover
  focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-brand
  focus-visible:ring-offset-2
  motion-reduce:transition-none
`;

const SECONDARY_BUTTON = `
  inline-flex min-h-12 items-center justify-center
  rounded-xl border border-line bg-surface
  px-5 py-3 text-sm font-semibold text-ink
  transition-colors hover:bg-brand-soft
  hover:text-brand
  focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-brand
  focus-visible:ring-offset-2
  motion-reduce:transition-none
`;

function WorkspaceIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M17.5 14v7M14 17.5h7" />
    </svg>
  );
}

function FeatureCard({ title, description }) {
  return (
    <article
      className="
        rounded-card border border-line
        bg-surface p-5 sm:p-6
      "
    >
      <span
        className="
          inline-flex items-center gap-1.5
          rounded-full border border-line
          bg-canvas px-2.5 py-1
          text-[10px] font-semibold
          uppercase tracking-wide text-muted
        "
      >
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
        Upcoming
      </span>

      <h3
        className="
          mt-4 font-display text-lg
          font-bold tracking-tight text-ink
        "
      >
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    </article>
  );
}

export default function WorkspacePage() {
  const { user } = useAuth();

  const workspace = WORKSPACES[user?.role];

  if (!workspace) {
    return <AccessDeniedPage />;
  }

  const firstName = user.name?.trim().split(/\s+/)[0] || "there";

  return (
    <section
      aria-labelledby="workspace-title"
      className="
        mx-auto w-full max-w-content
        px-4 py-10 sm:px-6 sm:py-14
        lg:px-10 lg:py-20
      "
    >
      {/* Workspace header */}
      <div className="max-w-3xl">
        <p
          className="
            text-[11px] font-semibold uppercase
            tracking-eyebrow text-brand
          "
        >
          {workspace.label}
        </p>

        <h1
          id="workspace-title"
          className="
            mt-3 font-display text-4xl
            font-bold tracking-headline
            text-ink sm:text-5xl
          "
        >
          {workspace.title}
        </h1>

        <p className="mt-4 text-base leading-7 text-muted">
          Welcome, {firstName}. {workspace.description}
        </p>
      </div>

      {/* Workspace development state */}
      <div
        className="
          mt-10 rounded-panel border
          border-line bg-surface
          p-6 shadow-soft sm:p-10
        "
      >
        <div
          className="
            flex flex-col gap-6
            lg:flex-row lg:items-start lg:gap-8
          "
        >
          <div
            className="
              flex h-16 w-16 shrink-0
              items-center justify-center
              rounded-2xl bg-brand-soft text-brand
            "
          >
            <WorkspaceIcon />
          </div>

          <div className="min-w-0 flex-1">
            <span
              className="
                inline-flex items-center gap-2
                rounded-full bg-brand-soft
                px-3 py-1.5 text-xs
                font-semibold text-brand
              "
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              Under development
            </span>

            <h2
              className="
                mt-4 font-display text-2xl
                font-bold tracking-headline
                text-ink sm:text-3xl
              "
            >
              Your workspace is taking shape.
            </h2>

            <p
              className="
                mt-3 max-w-2xl text-sm
                leading-7 text-muted
              "
            >
              {workspace.status} In the meantime, you can manage your personal
              information and account security.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/account/profile" className={PRIMARY_BUTTON}>
                Manage profile
              </Link>

              <Link to="/account/password" className={SECONDARY_BUTTON}>
                Account security
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming workspace modules */}
      <div className="mt-12">
        <h2
          className="
            font-display text-2xl font-bold
            tracking-headline text-ink
          "
        >
          What's coming
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          Features planned for your Blissora workspace.
        </p>

        <div
          className="
            mt-6 grid gap-4
            sm:grid-cols-2 lg:grid-cols-3
          "
        >
          {workspace.features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
