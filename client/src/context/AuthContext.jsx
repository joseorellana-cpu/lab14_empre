import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setAuthToken, setUnauthorizedHandler } from "../services/apiClient";
import authService from "../services/authService";

const STORAGE_KEY = "tienda.session";
const AuthContext = createContext(null);

function readSession() {
  try {
    const session = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return session?.token && session?.user ? session : null;
  } catch {
    return null;
  }
}

// The identity of the person: lives in the application state AND in the browser (it survives a reload).
// It is asked to the server only at login; after that every screen reads it from here.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const saved = readSession();
    setAuthToken(saved?.token ?? null); // before the first request of any screen
    return saved;
  });

  const save = useCallback((next) => {
    setAuthToken(next?.token ?? null);
    setSession(next);
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // storage blocked: the session still works until the tab is closed
    }
  }, []);

  const login = useCallback(
    async (username, password) => {
      const { token, user } = await authService.login(username, password);
      save({ token, user });
      return user;
    },
    [save]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // even if the server is down, the session ends here
    }
    save(null);
  }, [save]);

  // A token the server no longer accepts (deleted or expired) ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => save(null));
    return () => setUnauthorizedHandler(null);
  }, [save]);

  const value = useMemo(
    () => ({ user: session?.user ?? null, token: session?.token ?? null, isAuthenticated: Boolean(session), login, logout }),
    [session, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
