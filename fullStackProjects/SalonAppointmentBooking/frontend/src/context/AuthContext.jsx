import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
} from "../api/client";
import { useToast } from "./ToastContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [user, setUserState] = useState(null);
  const [accessToken, setAccessTokenState] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ref mirror: Axios interceptors run outside React's render cycle, so they
  // need a synchronous read of the current token. useState alone would lag.
  const accessTokenRef = useRef(null);

  // -------------------------------------------------------------------------
  // Internal setters
  // -------------------------------------------------------------------------
  const applyAuth = useCallback(
    ({ accessToken: at, refreshToken: rt, user: u }) => {
      if (at !== undefined) {
        accessTokenRef.current = at;
        setAccessTokenState(at);
      }
      if (rt) {
        localStorage.setItem(REFRESH_TOKEN_KEY, rt);
      }
      if (u !== undefined) setUserState(u);
    },
    [],
  );

  const clearAuth = useCallback(() => {
    accessTokenRef.current = null;
    setAccessTokenState(null);
    setUserState(null);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }, []);

  // -------------------------------------------------------------------------
  // 1) Register the auth bridge with the Axios client.
  //    Declared BEFORE the bootstrap effect so effects run in this order:
  //    bridge registered → bootstrap fires.
  // -------------------------------------------------------------------------
  useEffect(() => {
    registerAuthHandlers({
      getAccessToken: () => accessTokenRef.current,
      setTokens: ({ accessToken: at, refreshToken: rt, user: u }) => {
        applyAuth({ accessToken: at, refreshToken: rt, user: u });
      },
      onAuthFailure: (message) => {
        clearAuth();
        if (message) showToast(message, "error");
        navigate("/login", { replace: true });
      },
    });
  }, [applyAuth, clearAuth, navigate, showToast]);

  // -------------------------------------------------------------------------
  // 2) Session bootstrap — trade the stored refresh token for a session.
  //
  //    Goes through the shared `refreshTokens()` singleton, NOT api.post
  //    directly. In React StrictMode this effect double-fires on mount;
  //    without the singleton, both calls POST the same refresh token, the
  //    backend rotates the first, rejects the second, and the user gets
  //    logged out on every page load. The singleton guarantees one network
  //    request and also writes tokens to context via authBridge.setTokens.
  // -------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const stored = localStorage.getItem(REFRESH_TOKEN_KEY);
      if (!stored) {
        if (!cancelled) setLoading(false);
        return;
      }

      try {
        await refreshTokens();
      } catch (err) {
        const info = getErrorInfo(err);
        if (!cancelled) {
          if (info.errorCode === "ACCOUNT_DISABLED") {
            showToast("Your account has been disabled.", "error");
          }
          clearAuth();
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [clearAuth, showToast]);

  // -------------------------------------------------------------------------
  // login(email, password)
  // -------------------------------------------------------------------------
  const login = useCallback(
    async (email, password) => {
      const res = await api.post("/auth/login", { email, password });
      const { accessToken: at, refreshToken: rt, user: u } = res.data.data;
      applyAuth({ accessToken: at, refreshToken: rt, user: u });
      return u;
    },
    [applyAuth],
  );

  // -------------------------------------------------------------------------
  // logout() — fire-and-forget POST, always clears local state.
  // -------------------------------------------------------------------------
  const logout = useCallback(async () => {
    const rt = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (rt) {
      api.post("/auth/logout", { refreshToken: rt }).catch(() => {});
    }
    clearAuth();
    navigate("/login", { replace: true });
  }, [clearAuth, navigate]);

  // -------------------------------------------------------------------------
  // refresh() — manual, rarely used (interceptor handles the common case).
  // -------------------------------------------------------------------------
  const refresh = useCallback(async () => {
    const rt = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!rt) throw new Error("No refresh token available");
    const res = await api.post("/auth/refresh", { refreshToken: rt });
    const { accessToken: at, refreshToken: newRt, user: u } = res.data.data;
    applyAuth({ accessToken: at, refreshToken: newRt, user: u });
    return u;
  }, [applyAuth]);

  const setUser = useCallback((u) => setUserState(u), []);

  const value = { user, accessToken, loading, login, logout, refresh, setUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
