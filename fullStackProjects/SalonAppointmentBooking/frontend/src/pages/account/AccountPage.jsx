import { useAuth } from "../../context/AuthContext";
import Card from "../../components/shared/Card";
import AccountOverviewView from "../../components/brand/AccountOverviewView";

export default function AccountPage() {
  const { user } = useAuth();

  // Non-customer roles are directed to the restricted management portal notice
  // while retaining Profile/Password management via tabs.
  if (user?.role !== "CUSTOMER") {
    return (
      <Card className="border border-line p-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Welcome, {user?.name || "there"}.
        </h1>
        <p className="mt-3 text-sm text-muted">
          Welcome to the management portal. Please note that the admin and
          staff dashboard features are currently restricted to authorized
          personnel. You can still update your profile or password using the
          tabs above.
        </p>
      </Card>
    );
  }

  return <AccountOverviewView name={user.name} />;
}
