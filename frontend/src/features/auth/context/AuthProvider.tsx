import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getStoredSession, clearSessionStorage, StoredUser, AUTH_UPDATED_EVENT } from "@/shared/lib/api";

interface AuthContextValue {
  user: StoredUser | null;
  setUser: (user: StoredUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  setUser: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<StoredUser | null>(() => {
    return getStoredSession().user ?? null;
  });

  // Keep state in sync if another tab logs in/out
  useEffect(() => {
    const sync = () => setUserState(getStoredSession().user ?? null);
    window.addEventListener(AUTH_UPDATED_EVENT, sync);
    return () => window.removeEventListener(AUTH_UPDATED_EVENT, sync);
  }, []);

  const setUser = (u: StoredUser | null) => setUserState(u);

  const logout = async () => {
    clearSessionStorage();
    setUserState(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
