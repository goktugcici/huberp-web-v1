import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { loadSession, login as loginRequest, saveSession, Session } from '../lib/api';

interface AuthContextValue {
  session: Session | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => loadSession());

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      login: async (username, password) => {
        const nextSession = await loginRequest(username, password);
        saveSession(nextSession);
        setSession(nextSession);
      },
      logout: () => {
        saveSession(null);
        setSession(null);
      }
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
