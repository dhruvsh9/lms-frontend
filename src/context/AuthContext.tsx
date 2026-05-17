import { createContext, useContext, useState, type ReactNode } from 'react';

import { clearAuthSession, loadAuthSession, saveAuthSession } from '../lib/storage';
import type { AuthSession } from '../types/auth';

type AuthContextValue = {
  accessToken: string | null;
  isAuthenticated: boolean;
  session: AuthSession | null;
  setSession: (session: AuthSession) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSessionState] = useState<AuthSession | null>(() => loadAuthSession());

  function setSession(nextSession: AuthSession) {
    saveAuthSession(nextSession);
    setSessionState(nextSession);
  }

  function logout() {
    clearAuthSession();
    setSessionState(null);
  }

  return (
    <AuthContext.Provider
      value={{
        accessToken: session?.accessToken ?? null,
        isAuthenticated: Boolean(session?.accessToken),
        session,
        setSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
