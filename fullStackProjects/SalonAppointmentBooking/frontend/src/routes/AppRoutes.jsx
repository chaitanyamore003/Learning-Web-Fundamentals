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

// Service pages
import ServicePage from "../pages/services/ServicePage";
import ServiceDetailsPage from "../pages/services/ServiceDetailsPage";

// Public staff pages
import StaffPage from "../pages/staff/StaffPage";
import StaffDetailsPage from "../pages/staff/StaffDetailsPage";

// Booking pages
import BookingPage from "../pages/booking/BookingPage";
import BookingConfirmationPage from "../pages/booking/BookingConfirmationPage";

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

        {/* Treatment catalog */}
        <Route path="services" element={<ServicePage />} />
        <Route path="services/:id" element={<ServiceDetailsPage />} />

        {/* Salon professionals */}
        <Route path="staff" element={<StaffPage />} />
        <Route path="staff/:id" element={<StaffDetailsPage />} />

        {/* Public booking selection */}
        <Route path="booking" element={<BookingPage />} />

        {/* Guest-only authentication */}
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

        {/* Fallback */}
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

      {/* Authenticated role-specific routes */}
      <Route
        element={
          <RequireAuth>
            <RootLayout />
          </RequireAuth>
        }
      >
        {/* Customer routes */}
        <Route element={<RequireRole allowedRoles={["CUSTOMER"]} />}>
          <Route
            path="booking/confirmation"
            element={<BookingConfirmationPage />}
          />
        </Route>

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
