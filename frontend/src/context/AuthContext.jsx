import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { userService } from "../services/userService";
import { setAccessToken as setApiAccessToken } from "../services/api";

export const AuthContext = createContext(null);

function extract(payload) {
  return payload?.data ?? payload;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const payload = await userService.getMe();
    const nextUser = extract(payload);
    setUser(nextUser);
    return nextUser;
  }, []);

  const applyAuthPayload = useCallback((payload) => {
    const data = extract(payload);
    const token = data?.accessToken ?? payload?.accessToken ?? null;
    if (token) {
      setAccessToken(token);
      setApiAccessToken(token);
    }
    if (data?.user) setUser(data.user);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const payload = await authService.refresh();
      applyAuthPayload(payload);
      await loadCurrentUser();
      return true;
    } catch {
      setApiAccessToken(null);
      setAccessToken(null);
      setUser(null);
      return false;
    }
  }, [applyAuthPayload, loadCurrentUser]);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshSession();
      if (active) setIsLoading(false);
    })();
    return () => { active = false; };
  }, [refreshSession]);

  const login = useCallback(async (credentials) => {
    const payload = await authService.login(credentials);
    applyAuthPayload(payload);
    const data = extract(payload);
    if (data?.user) setUser(data.user);
    else await loadCurrentUser();
  }, [applyAuthPayload, loadCurrentUser]);

  const register = useCallback(async (details) => {
    const payload = await authService.register(details);
    applyAuthPayload(payload);
    const data = extract(payload);
    if (data?.user) setUser(data.user);
    else await loadCurrentUser();
  }, [applyAuthPayload, loadCurrentUser]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setApiAccessToken(null);
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({
    user,
    accessToken,
    isAuthenticated: Boolean(accessToken && user),
    isLoading,
    login,
    register,
    logout,
    refreshSession,
    loadCurrentUser,
  }), [user, accessToken, isLoading, login, register, logout, refreshSession, loadCurrentUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
