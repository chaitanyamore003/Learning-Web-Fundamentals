import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  api,
  REFRESH_TOKEN_KEY,
  registerAuthHandlers,
  getErrorInfo,
  refreshTokens,
  unwrapApiData,
  invalidateRefreshSession,
} from "../api/client.api";

import { useToast } from "./ToastContext";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const AuthContext = createContext(null);

const VALID_ROLES = new Set(["CUSTOMER", "STAFF", "ADMIN"]);

const SESSION_FAILURE_CODES = new Set([
  "UNAUTHORIZED",
  "INVALID_TOKEN",
  "INVALID_REFRESH_TOKEN",
  "REFRESH_TOKEN_EXPIRED",
  "ACCOUNT_DISABLED",
  "CLIENT_NO_REFRESH_TOKEN",
  "CLIENT_INVALID_REFRESH_RESPONSE",
  "CLIENT_REFRESH_STORAGE_UNAVAILABLE",
]);

// ---------------------------------------------------------------------------
// Authentication helpers
// ---------------------------------------------------------------------------

function createAuthError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function validateAuthResponse(
  data,
  errorCode = "CLIENT_INVALID_REFRESH_RESPONSE",
) {
  const validAccessToken =
    typeof data?.accessToken === "string" && Boolean(data.accessToken.trim());

  const validRefreshToken =
    typeof data?.refreshToken === "string" && Boolean(data.refreshToken.trim());

  const validUser =
    data?.user &&
    typeof data.user === "object" &&
    data.user.id != null &&
    VALID_ROLES.has(data.user.role);

  if (!validAccessToken || !validRefreshToken || !validUser) {
    throw createAuthError(
      errorCode,
      "The server returned an invalid authentication response.",
    );
  }
}

function readRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    throw createAuthError(
      "CLIENT_REFRESH_STORAGE_UNAVAILABLE",
      "Your browser does not allow access to local storage.",
    );
  }
}

function writeRefreshToken(token) {
  try {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } catch {
    throw createAuthError(
      "CLIENT_REFRESH_STORAGE_UNAVAILABLE",
      "Unable to save your authentication session.",
    );
  }
}

function removeRefreshToken() {
  try {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // In-memory authentication must still be cleared.
  }
}

function isSessionFailure(error) {
  const info = getErrorInfo(error);

  return (
    info.status === 401 ||
    info.status === 403 ||
    SESSION_FAILURE_CODES.has(info.errorCode)
  );
}

function getSessionFailureMessage(errorCode) {
  switch (errorCode) {
    case "ACCOUNT_DISABLED":
      return "Your account has been disabled.";

    case "CLIENT_REFRESH_STORAGE_UNAVAILABLE":
      return "Your browser could not restore your session.";

    case "CLIENT_INVALID_REFRESH_RESPONSE":
      return "Unable to verify your session. Please sign in again.";

    default:
      return "Your session has expired. Please sign in again.";
  }
}

// ---------------------------------------------------------------------------
// Authentication provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Authentication state.
  const [user, setUserState] = useState(null);
  const [accessToken, setAccessTokenState] = useState(null);
  const [loading, setLoading] = useState(true);

  // Retains recoverable session restoration errors.
  const [sessionError, setSessionError] = useState(null);

  // Axios interceptors need synchronous access to the token.
  const accessTokenRef = useRef(null);

  // Prevent outdated authentication operations from modifying
  // a session that has already been cleared or replaced.
  const sessionVersionRef = useRef(0);
  const loginAttemptRef = useRef(0);

  // Keep navigation and notifications current without restarting
  // the authentication bootstrap when their identities change.
  const uiRef = useRef({
    navigate,
    showToast,
  });

  useEffect(() => {
    uiRef.current = {
      navigate,
      showToast,
    };
  }, [navigate, showToast]);

  // -------------------------------------------------------------------------
  // Apply authenticated session
  // -------------------------------------------------------------------------

  const applyAuth = useCallback((data) => {
    validateAuthResponse(data);

    // Update the token ref synchronously for Axios interceptors.
    accessTokenRef.current = data.accessToken;

    setAccessTokenState(data.accessToken);
    setUserState(data.user);
    setSessionError(null);
  }, []);

  // -------------------------------------------------------------------------
  // Clear authenticated session
  // -------------------------------------------------------------------------

  const clearAuth = useCallback(() => {
    // Invalidate pending authentication operations.
    sessionVersionRef.current += 1;
    loginAttemptRef.current += 1;

    // Prevent pending refresh responses from restoring
    // a session after logout or authentication failure.
    invalidateRefreshSession();

    accessTokenRef.current = null;

    setAccessTokenState(null);
    setUserState(null);
    setSessionError(null);
    setLoading(false);

    removeRefreshToken();
  }, []);

  // -------------------------------------------------------------------------
  // Handle permanent authentication failure
  // -------------------------------------------------------------------------

  const endSession = useCallback(
    (message, redirectToLogin = true) => {
      clearAuth();

      if (message) {
        uiRef.current.showToast(message, "error");
      }

      if (redirectToLogin) {
        uiRef.current.navigate("/login", {
          replace: true,
        });
      }
    },
    [clearAuth],
  );

  // -------------------------------------------------------------------------
  // Register Axios authentication bridge
  // -------------------------------------------------------------------------

  useEffect(() => {
    registerAuthHandlers({
      getAccessToken: () => accessTokenRef.current,

      setTokens: (data) => {
        // client.js has already persisted the rotated refresh token.
        // This callback only updates React authentication state.
        applyAuth(data);
      },

      onAuthFailure: (message) => {
        endSession(message);
      },
    });

    return () => {
      registerAuthHandlers({
        getAccessToken: () => null,
        setTokens: () => {},
        onAuthFailure: () => {},
      });
    };
  }, [applyAuth, endSession]);

  // -------------------------------------------------------------------------
  // Restore an existing session
  // -------------------------------------------------------------------------

  const restoreSession = useCallback(
    async (isActive = () => true) => {
      const currentVersion = sessionVersionRef.current;

      function isCurrentSession() {
        return isActive() && currentVersion === sessionVersionRef.current;
      }

      if (!isCurrentSession()) {
        return null;
      }

      setLoading(true);
      setSessionError(null);

      try {
        const storedRefreshToken = readRefreshToken();

        if (!storedRefreshToken) {
          return null;
        }

        // Always use the shared refresh singleton.
        //
        // This prevents duplicate refresh requests during
        // React StrictMode and concurrent API calls.
        const data = await refreshTokens();

        if (!isCurrentSession()) {
          return null;
        }

        // Tokens and user information have already been
        // applied through the authentication bridge.
        return data.user;
      } catch (error) {
        if (!isCurrentSession()) {
          return null;
        }

        const info = getErrorInfo(error);

        // An older operation must not modify a newer session.
        if (info.errorCode === "CLIENT_SESSION_CHANGED") {
          return null;
        }

        if (isSessionFailure(error)) {
          const shouldNotify = [
            "ACCOUNT_DISABLED",
            "CLIENT_REFRESH_STORAGE_UNAVAILABLE",
            "CLIENT_INVALID_REFRESH_RESPONSE",
          ].includes(info.errorCode);

          // Do not force a redirect from a public page
          // during application initialization.
          endSession(
            shouldNotify ? getSessionFailureMessage(info.errorCode) : null,
            false,
          );

          return null;
        }

        // Temporary network errors or server outages.
        // Preserve the refresh token so restoration can
        // be attempted again when connectivity returns.
        setSessionError(info);

        uiRef.current.showToast(
          "Unable to restore your session. Please try again.",
          "error",
        );

        return null;
      } finally {
        if (isCurrentSession()) {
          setLoading(false);
        }
      }
    },
    [endSession],
  );

  // -------------------------------------------------------------------------
  // Initial session bootstrap
  // -------------------------------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    void restoreSession(() => !cancelled);

    return () => {
      cancelled = true;
    };
  }, [restoreSession]);

  // -------------------------------------------------------------------------
  // Login
  // -------------------------------------------------------------------------

  const login = useCallback(
    async (email, password) => {
      const attempt = ++loginAttemptRef.current;
      const currentVersion = sessionVersionRef.current;

      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const data = unwrapApiData(response);

      validateAuthResponse(data, "CLIENT_INVALID_LOGIN_RESPONSE");

      // Ignore login responses from outdated requests.
      if (
        attempt !== loginAttemptRef.current ||
        currentVersion !== sessionVersionRef.current
      ) {
        throw createAuthError(
          "CLIENT_SESSION_CHANGED",
          "This authentication request is no longer active.",
        );
      }

      // Persist the refresh token before marking
      // the user as authenticated.
      writeRefreshToken(data.refreshToken);

      // Invalidate any previous authentication session.
      invalidateRefreshSession();
      sessionVersionRef.current += 1;

      applyAuth(data);
      setLoading(false);

      // Preserve the existing login() return contract.
      // LoginPage will handle role-based navigation.
      return data.user;
    },
    [applyAuth],
  );

  // -------------------------------------------------------------------------
  // Logout
  // -------------------------------------------------------------------------

  const logout = useCallback(async () => {
    let refreshToken = null;

    try {
      refreshToken = readRefreshToken();
    } catch {
      // Logout must still work if storage is unavailable.
    }

    // Immediately clear local authentication.
    // Do not wait for the backend logout request.
    clearAuth();

    uiRef.current.navigate("/login", {
      replace: true,
    });

    // Best-effort backend session revocation.
    //
    // The backend logout endpoint is idempotent.
    // A connectivity failure must not prevent local logout.
    if (refreshToken) {
      void api
        .post("/auth/logout", {
          refreshToken,
        })
        .catch(() => {
          // Local authentication has already been cleared.
        });
    }
  }, [clearAuth]);

  // -------------------------------------------------------------------------
  // Manual token refresh
  // -------------------------------------------------------------------------

  const refresh = useCallback(async () => {
    const currentVersion = sessionVersionRef.current;

    try {
      // Never issue a direct POST /auth/refresh here.
      // All refresh operations must share the singleton.
      const data = await refreshTokens();

      if (currentVersion !== sessionVersionRef.current) {
        throw createAuthError(
          "CLIENT_SESSION_CHANGED",
          "The authentication session has changed.",
        );
      }

      setSessionError(null);

      return data.user;
    } catch (error) {
      const info = getErrorInfo(error);

      if (
        currentVersion !== sessionVersionRef.current ||
        info.errorCode === "CLIENT_SESSION_CHANGED"
      ) {
        throw error;
      }

      if (isSessionFailure(error)) {
        endSession(getSessionFailureMessage(info.errorCode));
      } else {
        // Preserve the current session on transient failures.
        setSessionError(info);
      }

      throw error;
    }
  }, [endSession]);

  // -------------------------------------------------------------------------
  // Retry session restoration
  // -------------------------------------------------------------------------

  const retrySession = useCallback(() => {
    return restoreSession();
  }, [restoreSession]);

  // -------------------------------------------------------------------------
  // Update authenticated user profile
  // -------------------------------------------------------------------------

  const setUser = useCallback((updatedUser) => {
    setUserState((currentUser) => {
      // A delayed profile response must not restore
      // a user after logout.
      if (!currentUser) {
        return currentUser;
      }

      const nextUser =
        typeof updatedUser === "function"
          ? updatedUser(currentUser)
          : updatedUser;

      if (!nextUser || typeof nextUser !== "object") {
        return currentUser;
      }

      // Prevent another user's profile from replacing
      // the authenticated user's information.
      if (
        nextUser.id != null &&
        String(nextUser.id) !== String(currentUser.id)
      ) {
        return currentUser;
      }

      // Profile update responses may contain only
      // name and phone. Preserve authentication fields.
      return {
        ...currentUser,
        ...nextUser,
        id: currentUser.id,
        role: currentUser.role,
      };
    });
  }, []);

  // -------------------------------------------------------------------------
  // Derived authentication state
  // -------------------------------------------------------------------------

  const isAuthenticated = Boolean(user && accessToken);

  const role = user?.role ?? null;

  const isCustomer = role === "CUSTOMER";
  const isStaff = role === "STAFF";
  const isAdmin = role === "ADMIN";

  // -------------------------------------------------------------------------
  // Context value
  // -------------------------------------------------------------------------

  const value = useMemo(
    () => ({
      // Existing authentication state.
      user,
      accessToken,
      loading,

      // Additional authentication state.
      isLoading: loading,
      isAuthenticated,
      sessionError,

      // Role-based authorization helpers.
      role,
      isCustomer,
      isStaff,
      isAdmin,

      // Existing methods.
      login,
      logout,
      refresh,
      setUser,

      // Additional methods.
      refreshSession: refresh,
      retrySession,
    }),
    [
      user,
      accessToken,
      loading,
      isAuthenticated,
      sessionError,
      role,
      isCustomer,
      isStaff,
      isAdmin,
      login,
      logout,
      refresh,
      setUser,
      retrySession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ---------------------------------------------------------------------------
// Authentication hook
// ---------------------------------------------------------------------------

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}
