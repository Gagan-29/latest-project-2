import { createContext, useContext, useMemo, useState } from "react";
import { clearAuth, loadAuth, saveAuth } from "./authStore";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadAuth());

  const value = useMemo(() => {
    return {
      auth,
      login: (nextAuth) => {
        saveAuth(nextAuth);
        setAuth(nextAuth);
      },
      logout: () => {
        clearAuth();
        setAuth(null);
      },
    };
  }, [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider/>");
  return ctx;
}


