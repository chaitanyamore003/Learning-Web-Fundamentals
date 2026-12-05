import { Routes, Route } from "react-router-dom";

import { ToastProvider } from "./context/ToastContext";
import { AuthProvider } from "./context/AuthContext";

import ScrollToTop from "./components/shared/ScrollToTop";
import RootLayout from "./layouts/RootLayout";
import AccountLayout from "./layouts/AccountLayout";
import RequireAuth from "./components/auth/RequireAuth";
import GuestOnly from "./components/auth/GuestOnly";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AccountPage from "./pages/account/AccountPage";
import ProfilePage from "./pages/account/ProfilePage";
import PasswordPage from "./pages/account/PasswordPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          {/* Public pages — nav + footer via RootLayout */}
          <Route element={<RootLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/login"
              element={
                <GuestOnly>
                  <LoginPage />
                </GuestOnly>
              }
            />
            <Route
              path="/register"
              element={
                <GuestOnly>
                  <RegisterPage />
                </GuestOnly>
              }
            />
            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Authenticated account section — guard + tab layout */}
          <Route
            element={
              <RequireAuth>
                <AccountLayout />
              </RequireAuth>
            }
          >
            <Route path="/account" element={<AccountPage />} />
            <Route path="/account/profile" element={<ProfilePage />} />
            <Route path="/account/password" element={<PasswordPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
