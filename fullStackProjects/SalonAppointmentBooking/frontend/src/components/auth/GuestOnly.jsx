import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loader from "../shared/Loader";

export default function GuestOnly({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loader fullScreen />;

  if (user) return <Navigate to="/account" replace />;

  return children;
}
