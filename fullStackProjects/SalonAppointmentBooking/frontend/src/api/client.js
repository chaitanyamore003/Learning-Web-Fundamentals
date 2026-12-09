import axios from "axios";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");

const REQUEST_TIMEOUT = 20000;

export const REFRESH_TOKEN_KEY = "blissora_refresh_token";

if (!BASE_URL) {
  console.error(
    "[Blissora] VITE_API_BASE_URL is not configured. " +
      "Copy .env.example to .env and restart the development server.",
  );
}

function createClientError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function assertBaseUrl() {
  if (!BASE_URL) {
    throw createClientError(
      "CLIENT_CONFIGURATION_ERROR",
      "The API server URL is not configured.",
    );
  }
}

// ---------------------------------------------------------------------------
// Authentication bridge
// ---------------------------------------------------------------------------

export const authBridge = {
  getAccessToken: () => null,
  setTokens: () => {},
  onAuthFailure: () => {},
};

export function registerAuthHandlers(handlers) {
  Object.assign(authBridge, handlers);
}

// ---------------------------------------------------------------------------
// API clients
// ---------------------------------------------------------------------------

// Main Axios instance used by frontend API modules.
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Separate client without interceptors.
//
// Refresh requests must not pass through the main response
// interceptor, otherwise failed refresh requests could create
// an infinite refresh loop.
const refreshApi = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ---------------------------------------------------------------------------
// Authentication helpers
// ---------------------------------------------------------------------------

const AUTH_ENDPOINT_PATTERN =
  /(?:^|\/)auth\/(?:login|register|refresh|logout)\/?$/;

const SESSION_DEAD_CODES = new Set([
  "UNAUTHORIZED",
  "INVALID_TOKEN",
  "INVALID_REFRESH_TOKEN",
  "REFRESH_TOKEN_EXPIRED",
  "ACCOUNT_DISABLED",
]);

function isAuthEndpoint(url = "") {
  const path = url.split(/[?#]/)[0];
  return AUTH_ENDPOINT_PATTERN.test(path);
}

function getStoredRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    throw createClientError(
      "CLIENT_REFRESH_STORAGE_UNAVAILABLE",
      "Your browser does not allow session storage access.",
    );
  }
}

function storeRefreshToken(token) {
  try {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } catch {
    throw createClientError(
      "CLIENT_REFRESH_STORAGE_UNAVAILABLE",
      "Unable to save your authentication session.",
    );
  }
}

function getRequestAccessToken(config) {
  const authorization =
    config?.headers?.get?.("Authorization") || config?.headers?.Authorization;

  if (
    typeof authorization !== "string" ||
    !authorization.startsWith("Bearer ")
  ) {
    return null;
  }

  return authorization.slice(7);
}

// ---------------------------------------------------------------------------
// Session lifecycle
// ---------------------------------------------------------------------------

let sessionVersion = 0;
let refreshFlight = null;
let lastRotation = null;

// AuthContext should call this when explicitly ending or
// replacing an authentication session.
//
// Pending refresh responses from an older session will then
// be ignored instead of restoring that session.
export function invalidateRefreshSession() {
  sessionVersion += 1;
  refreshFlight = null;
  lastRotation = null;
}

// ---------------------------------------------------------------------------
// Response data extraction
// ---------------------------------------------------------------------------

// Supports both:
//
// { success: true, data: {...} }
//
// and:
//
// {...}
//
// Always pass the complete Axios response to this helper.
export function unwrapApiData(response) {
  const body = response?.data;

  if (
    body !== null &&
    typeof body === "object" &&
    Object.prototype.hasOwnProperty.call(body, "data")
  ) {
    return body.data;
  }

  return body;
}

// ---------------------------------------------------------------------------
// Request interceptor
// ---------------------------------------------------------------------------

api.interceptors.request.use((config) => {
  assertBaseUrl();

  const token = isAuthEndpoint(config.url) ? null : authBridge.getAccessToken();

  // Never retry a request using credentials from a different
  // authentication session.
  if (
    config._retry &&
    (config._sessionVersion !== sessionVersion ||
      config._retryAccessToken !== token)
  ) {
    throw createClientError(
      "CLIENT_SESSION_CHANGED",
      "The authentication session has changed.",
    );
  }

  config._sessionVersion = sessionVersion;

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.delete("Authorization");
  }

  return config;
});

// ---------------------------------------------------------------------------
// Refresh token management
// ---------------------------------------------------------------------------

export function refreshTokens() {
  let refreshToken;

  try {
    assertBaseUrl();

    refreshToken = getStoredRefreshToken();

    if (!refreshToken) {
      throw createClientError(
        "CLIENT_NO_REFRESH_TOKEN",
        "No refresh token is available.",
      );
    }
  } catch (error) {
    return Promise.reject(error);
  }

  const currentVersion = sessionVersion;
  const previousAccessToken = authBridge.getAccessToken();

  // All simultaneous refresh requests for the same session
  // share one promise.
  if (
    refreshFlight &&
    refreshFlight.token === refreshToken &&
    refreshFlight.version === currentVersion &&
    refreshFlight.accessToken === previousAccessToken
  ) {
    return refreshFlight.promise;
  }

  const flight = {
    token: refreshToken,
    accessToken: previousAccessToken,
    version: currentVersion,
    promise: null,
  };

  refreshFlight = flight;

  function assertSessionUnchanged() {
    if (
      sessionVersion !== currentVersion ||
      getStoredRefreshToken() !== refreshToken ||
      authBridge.getAccessToken() !== previousAccessToken
    ) {
      throw createClientError(
        "CLIENT_SESSION_CHANGED",
        "The authentication session has changed.",
      );
    }
  }

  flight.promise = refreshApi
    .post("/auth/refresh", {
      refreshToken,
    })
    .then(
      (response) => {
        // Ignore refresh responses that belong to a session
        // which has already been cleared or replaced.
        assertSessionUnchanged();

        const data = unwrapApiData(response);

        // The backend rotates both tokens on successful refresh.
        if (
          typeof data?.accessToken !== "string" ||
          !data.accessToken.trim() ||
          typeof data?.refreshToken !== "string" ||
          !data.refreshToken.trim()
        ) {
          throw createClientError(
            "CLIENT_INVALID_REFRESH_RESPONSE",
            "The server returned an invalid authentication response.",
          );
        }

        storeRefreshToken(data.refreshToken);

        // Remember the latest rotation so delayed 401 responses
        // can reuse the new token instead of refreshing again.
        lastRotation = {
          from: previousAccessToken,
          to: data.accessToken,
          refreshToken: data.refreshToken,
          version: currentVersion,
        };

        authBridge.setTokens(data);

        return data;
      },
      (error) => {
        // A failed request from an older session must not
        // log out a newly authenticated user.
        assertSessionUnchanged();

        throw error;
      },
    )
    .finally(() => {
      if (refreshFlight === flight) {
        refreshFlight = null;
      }
    });

  return flight.promise;
}

// ---------------------------------------------------------------------------
// Session failure handling
// ---------------------------------------------------------------------------

let lastAuthFailureAt = 0;

function handleAuthFailure(message) {
  const now = Date.now();

  // Avoid duplicate notifications from simultaneous failures.
  if (now - lastAuthFailureAt < 1000) return;

  lastAuthFailureAt = now;

  invalidateRefreshSession();

  authBridge.onAuthFailure(message);
}

function shouldEndSession(error) {
  const status = error?.response?.status;
  const errorCode = error?.response?.data?.errorCode;

  // Refresh credentials have been rejected by the backend.
  if (status === 401 || status === 403) {
    return true;
  }

  if (SESSION_DEAD_CODES.has(errorCode)) {
    return true;
  }

  // Client-side failures that prevent session recovery.
  return [
    "CLIENT_NO_REFRESH_TOKEN",
    "CLIENT_INVALID_REFRESH_RESPONSE",
    "CLIENT_REFRESH_STORAGE_UNAVAILABLE",
  ].includes(error?.code);
}

function getSessionFailureMessage(errorCode) {
  if (errorCode === "ACCOUNT_DISABLED") {
    return "Your account has been disabled.";
  }

  return "Your session has expired. Please sign in again.";
}

// ---------------------------------------------------------------------------
// Request retry helpers
// ---------------------------------------------------------------------------

function wasRecentlyRefreshed(previousToken, currentToken) {
  if (!lastRotation || !previousToken || !currentToken) {
    return false;
  }

  try {
    return (
      lastRotation.version === sessionVersion &&
      lastRotation.from === previousToken &&
      lastRotation.to === currentToken &&
      lastRotation.refreshToken === getStoredRefreshToken()
    );
  } catch {
    return false;
  }
}

function retryRequest(config, accessToken) {
  config._retry = true;
  config._retryAccessToken = accessToken;

  return api(config);
}

// ---------------------------------------------------------------------------
// Response interceptor
// ---------------------------------------------------------------------------

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const response = error?.response;
    const originalRequest = error?.config;

    // Network errors, timeouts and cancelled requests should
    // be handled by the calling component.
    if (!response || !originalRequest) {
      return Promise.reject(error);
    }

    const { status, data } = response;
    const errorCode = data?.errorCode;

    // Authentication endpoints handle their own errors.
    if (isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(error);
    }

    // Never refresh on validation errors, forbidden requests,
    // missing resources, conflicts or server errors.
    if (status !== 401) {
      return Promise.reject(error);
    }

    // Wrong credentials are a user input error, not a
    // session failure.
    if (errorCode === "INVALID_CREDENTIALS") {
      return Promise.reject(error);
    }

    // Ignore responses belonging to an invalidated session.
    if (originalRequest._sessionVersion !== sessionVersion) {
      return Promise.reject(error);
    }

    const requestToken = getRequestAccessToken(originalRequest);

    const currentToken = authBridge.getAccessToken();

    // Unauthenticated public requests must not trigger
    // session refreshes or login redirects.
    if (!requestToken || !currentToken) {
      return Promise.reject(error);
    }

    // Another request may have already refreshed the token
    // while this request was still waiting for its response.
    if (requestToken !== currentToken) {
      if (
        errorCode === "TOKEN_EXPIRED" &&
        !originalRequest._retry &&
        wasRecentlyRefreshed(requestToken, currentToken)
      ) {
        return retryRequest(originalRequest, currentToken);
      }

      return Promise.reject(error);
    }

    // Expired access token: attempt silent refresh once.
    if (errorCode === "TOKEN_EXPIRED" && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const tokens = await refreshTokens();

        return retryRequest(originalRequest, tokens.accessToken);
      } catch (refreshError) {
        const sessionStillCurrent =
          originalRequest._sessionVersion === sessionVersion &&
          authBridge.getAccessToken() === requestToken;

        if (sessionStillCurrent && shouldEndSession(refreshError)) {
          const info = getErrorInfo(refreshError);

          handleAuthFailure(getSessionFailureMessage(info.errorCode));
        }

        // Temporary connectivity failures should not
        // automatically destroy the user's session.
        return Promise.reject(refreshError);
      }
    }

    // The token remains expired even after one retry,
    // or the backend has rejected the current session.
    if (errorCode === "TOKEN_EXPIRED" || SESSION_DEAD_CODES.has(errorCode)) {
      handleAuthFailure(getSessionFailureMessage(errorCode));
    }

    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------------------
// Validation error parsing
// ---------------------------------------------------------------------------

// Example backend message:
//
// "email: Invalid email; password: Password is too short"
//
// Returns:
//
// {
//   formError: null,
//   fields: {
//     email: "Invalid email",
//     password: "Password is too short"
//   }
// }

export function parseValidationError(message) {
  if (typeof message !== "string" || !message.trim()) {
    return {
      formError: null,
      fields: {},
    };
  }

  const fields = {};
  const formErrors = [];

  const parts = message
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  for (const part of parts) {
    const separatorIndex = part.indexOf(":");

    if (separatorIndex <= 0) {
      formErrors.push(part);
      continue;
    }

    const field = part.slice(0, separatorIndex).trim();

    const value = part.slice(separatorIndex + 1).trim();

    const validFieldName =
      /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(field) &&
      !["__proto__", "constructor", "prototype"].includes(field);

    if (validFieldName && value) {
      fields[field] = fields[field] ? `${fields[field]}; ${value}` : value;
    } else {
      formErrors.push(part);
    }
  }

  return {
    formError: formErrors.length ? formErrors.join("; ") : null,
    fields,
  };
}

// ---------------------------------------------------------------------------
// Centralized error normalization
// ---------------------------------------------------------------------------

const DEFAULT_ERROR_MESSAGES = {
  400: "Please check the information you entered.",
  401: "Authentication is required. Please sign in.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource could not be found.",
  409: "This action conflicts with existing information.",
  422: "Please check the information you entered.",
  429: "Too many requests. Please try again later.",
  500: "Something went wrong on our server.",
  502: "The server is temporarily unavailable.",
  503: "The service is temporarily unavailable.",
  504: "The server took too long to respond.",
};

export function getErrorInfo(error) {
  const response = error?.response;
  const data = response?.data;

  // Backend errors.
  if (response) {
    const status = response.status;

    const errorCode =
      typeof data?.errorCode === "string" ? data.errorCode : null;

    const backendMessage =
      typeof data?.message === "string" ? data.message.trim() : "";

    return {
      status,
      errorCode,

      // Avoid displaying internal server details to users.
      message:
        (status < 500 ? backendMessage : "") ||
        DEFAULT_ERROR_MESSAGES[status] ||
        "Something went wrong. Please try again.",
    };
  }

  // Cancelled API request.
  if (axios.isCancel(error) || error?.code === "ERR_CANCELED") {
    return {
      status: 0,
      errorCode: "REQUEST_CANCELLED",
      message: "The request was cancelled.",
    };
  }

  // Request timeout.
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return {
      status: 0,
      errorCode: "REQUEST_TIMEOUT",
      message: "The server is taking too long to respond. Please try again.",
    };
  }

  // Explicitly generated client errors.
  if (typeof error?.code === "string" && error.code.startsWith("CLIENT_")) {
    return {
      status: 0,
      errorCode: error.code,
      message: error.message,
    };
  }

  // Network or connectivity failure.
  return {
    status: 0,
    errorCode: null,
    message:
      "Unable to connect to the server. Please check your internet connection and try again.",
  };
}
