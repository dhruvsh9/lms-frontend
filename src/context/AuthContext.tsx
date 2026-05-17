import { useState, type ReactNode } from 'react';

import { clearAuthSession, loadAuthSession, saveAuthSession } from '../lib/storage';
import type { AuthSession } from '../types/auth';
import { AuthContext } from './auth-context';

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
