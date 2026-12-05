import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/shared/Card";

export default function AccountPage() {
  const { user } = useAuth();

  // Non-customer roles are directed to the restricted management portal notice
  // while retaining Profile/Password management via tabs.
  if (user?.role !== "CUSTOMER") {
    return (
      <Card className="border border-charcoal/10 p-8">
        <h1 className="font-serif font-bold tracking-tight text-2xl text-charcoal">
          Welcome, {user?.name || "there"}.
        </h1>
        <p className="mt-3 text-sm text-charcoal/60">
          Welcome to the management portal. Please note that the admin and
          staff dashboard features are currently restricted to authorized
          personnel. You can still update your profile or password using the
          tabs above.
        </p>
      </Card>
    );
  }

  return (
    <div>
      <Card className="border border-charcoal/10 p-8">
        <h1 className="font-serif font-bold tracking-tight text-3xl text-charcoal">
          Welcome, {user.name}
        </h1>
        <p className="mt-3 text-sm text-charcoal/60">
          Your account is ready. Manage your upcoming appointments, view your
          booking history, and update your preferences below.
        </p>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <ActionCard
          to="/account/profile"
          title="Profile"
          description="Update your name and phone number."
        />
        <ActionCard
          to="/account/password"
          title="Password"
          description="Change the password for your account."
        />
      </div>
    </div>
  );
}

function ActionCard({ to, title, description }) {
  return (
    <Link to={to} className="group block">
      <Card className="h-full border border-charcoal/10 p-6 transition-colors group-hover:bg-charcoal/[0.03]">
        <h2 className="font-serif font-bold tracking-tight text-lg text-charcoal">{title}</h2>
        <p className="mt-1.5 text-sm text-charcoal/60">{description}</p>
        <p className="mt-4 text-sm font-medium text-lavender">Open →</p>
      </Card>
    </Link>
  );
}
