import axios from "axios";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!BASE_URL) {
  // Fail loud during dev, not silently in prod.
  console.error(
    "[Blissora] VITE_API_BASE_URL is not set. Copy .env.example → .env and restart the dev server.",
  );
}

// localStorage key for the refresh token. Documented trade-off until the
// backend supports httpOnly cookies: localStorage is XSS-exposed, but the
// access token stays in memory (React state) so the blast radius is bounded.
export const REFRESH_TOKEN_KEY = "blissora_refresh_token";

// ---------------------------------------------------------------------------
// Auth bridge
// ---------------------------------------------------------------------------
// Axios interceptors live outside React. AuthContext owns the in-memory access
// token and user; we need to read/write those from interceptors without a
// circular import. Solution: a tiny registry that AuthContext populates on
// mount via registerAuthHandlers().
export const authBridge = {
  getAccessToken: () => null, // () => string | null
  setTokens: () => {}, // ({ accessToken, refreshToken?, user? }) => void
  onAuthFailure: () => {}, // (message) => void — clears state, redirects to /login
};

export function registerAuthHandlers(handlers) {
  Object.assign(authBridge, handlers);
}

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------
export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach Bearer token to every outbound request (if we have one). Public
// endpoints won't mind an extra header, and protected ones require exactly
// this format: `Authorization: Bearer <token>`.
api.interceptors.request.use((config) => {
  const token = authBridge.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------------------------------------------------------------------------
// Refresh singleton
// ---------------------------------------------------------------------------
// If two protected requests 401 simultaneously, both would try to refresh.
// The first rotation invalidates the refresh token the second is already
// sending → second fails → user gets logged out. Fix: one shared in-flight
// refresh promise that all waiters await.
let refreshPromise = null;

export function refreshTokens() {
  if (refreshPromise) return refreshPromise;

  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) {
    return Promise.reject(new Error("No refresh token available"));
  }

  refreshPromise = axios
    .post(`${BASE_URL}/auth/refresh`, { refreshToken })
    .then((response) => {
      const data = response.data.data; // { accessToken, refreshToken, user }
      localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
      authBridge.setTokens(data);
      return data; // ← return full object now, not just accessToken
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// Concurrent 401s can each trigger the failure path. Debounce so the user sees
// one toast and one redirect, not one per request.
let lastAuthFailureAt = 0;
function handleAuthFailure(message) {
  const now = Date.now();
  if (now - lastAuthFailureAt < 1000) return;
  lastAuthFailureAt = now;
  authBridge.onAuthFailure(message);
}

// ---------------------------------------------------------------------------
// Response interceptor — silent refresh + auth failure
// ---------------------------------------------------------------------------
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error;

    // Network error (no response) → pass straight to caller.
    if (!response) return Promise.reject(error);

    const { status, data } = response;
    const errorCode = data?.errorCode;
    const originalRequest = config;

    const url = originalRequest?.url || "";
    const isAuthEndpoint =
      url.includes("/auth/refresh") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/logout");

    // Only 401 codes that mean "the session is dead" should force logout.
    // INVALID_CREDENTIALS (wrong password on /users/me/password) is a user
    // mistake, not a session failure — let the page handle it.
    const SESSION_DEAD_CODES = [
      "UNAUTHORIZED",
      "INVALID_TOKEN",
      "INVALID_REFRESH_TOKEN",
      "REFRESH_TOKEN_EXPIRED",
    ];

    if (status === 401 && !isAuthEndpoint) {
      if (errorCode === "TOKEN_EXPIRED" && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          await refreshTokens();
          return api(originalRequest);
        } catch (refreshErr) {
          const info = getErrorInfo(refreshErr);
          const msg =
            info.errorCode === "ACCOUNT_DISABLED"
              ? "Your account has been disabled."
              : "Session expired. Please log in again.";
          handleAuthFailure(msg);
          return Promise.reject(error);
        }
      }

      if (SESSION_DEAD_CODES.includes(errorCode)) {
        handleAuthFailure("Session expired. Please log in again.");
      }
      // Otherwise fall through — pass the raw error to the caller.
    }

    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------------------
// Helpers used by forms / pages
// ---------------------------------------------------------------------------

// Backend joins field errors as "email: Invalid email; password: min 6 chars"
// → { fields: { email: "Invalid email", password: "min 6 chars" } }
// If we can't parse, fall back to a form-level error.
export function parseValidationError(message) {
  if (!message || typeof message !== "string") {
    return { formError: null, fields: {} };
  }

  const fields = {};
  const parts = message
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const part of parts) {
    const idx = part.indexOf(":");
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      // Only accept plausible field names, so "Invalid email" doesn't get
      // misinterpreted as a field called "Invalid email".
      if (key && val && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
        fields[key] = val;
      }
    }
  }

  return Object.keys(fields).length
    ? { formError: null, fields }
    : { formError: message, fields: {} };
}

// Normalize any thrown value into a predictable { status, errorCode, message }.
export function getErrorInfo(error) {
  const data = error?.response?.data;
  if (data) {
    return {
      status: error.response.status,
      errorCode: data.errorCode || null,
      message: data.message || "Something went wrong. Please try again.",
    };
  }
  if (error?.response) {
    return {
      status: error.response.status,
      errorCode: null,
      message: "Something went wrong. Please try again.",
    };
  }
  return { status: 0, errorCode: null, message: "Cannot reach the server." };
}
