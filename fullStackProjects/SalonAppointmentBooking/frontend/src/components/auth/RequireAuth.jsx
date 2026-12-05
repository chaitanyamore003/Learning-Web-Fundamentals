import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loader from "../shared/Loader";

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Bootstrap not finished — do NOT render the login page yet, or the user
  // sees a flash of /login before their session resolves.
  if (loading) return <Loader fullScreen />;

  if (!user) {
    // `replace` so the protected URL doesn't pile up in history.
    // `state.from` is read by the Login page to build ?returnTo=.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
