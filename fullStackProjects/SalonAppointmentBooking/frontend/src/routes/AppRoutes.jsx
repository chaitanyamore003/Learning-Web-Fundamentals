import { Routes, Route } from "react-router-dom";

// Layouts
import RootLayout from "../layouts/RootLayout";
import AccountLayout from "../layouts/AccountLayout";
import AuthLayout from "../layouts/AuthLayout";

// Authentication and authorization guards
import RequireAuth from "../components/auth/RequireAuth";
import RequireRole from "../components/auth/RequireRole";
import GuestOnly from "../components/auth/GuestOnly";

// Public pages
import LandingPage from "../pages/LandingPage";
import NotFoundPage from "../pages/NotFoundPage";

// Authentication pages
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// Shared account pages
import AccountPage from "../pages/account/AccountPage";
import ProfilePage from "../pages/account/ProfilePage";
import PasswordPage from "../pages/account/PasswordPage";

// Temporary role-specific workspace
import WorkspacePage from "../pages/workspace/WorkspacePage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<RootLayout />}>
        <Route index element={<LandingPage />} />

        {/* Authentication routes */}
        <Route
          element={
            <GuestOnly>
              <AuthLayout />
            </GuestOnly>
          }
        >
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* Public service and staff routes will be added here. */}

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Shared authenticated account routes */}
      <Route
        path="account"
        element={
          <RequireAuth>
            <AccountLayout />
          </RequireAuth>
        }
      >
        <Route index element={<AccountPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="password" element={<PasswordPage />} />
      </Route>

      {/* Role-protected workspaces */}
      <Route
        element={
          <RequireAuth>
            <RootLayout />
          </RequireAuth>
        }
      >
        {/* Administrator routes */}
        <Route element={<RequireRole allowedRoles={["ADMIN"]} />}>
          <Route path="admin" element={<WorkspacePage />} />
        </Route>

        {/* Staff routes */}
        <Route element={<RequireRole allowedRoles={["STAFF"]} />}>
          <Route path="staff/dashboard" element={<WorkspacePage />} />
        </Route>
      </Route>
    </Routes>
  );
}
