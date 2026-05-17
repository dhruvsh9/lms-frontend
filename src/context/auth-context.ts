import { createContext } from 'react';

import type { AuthSession } from '../types/auth';

export type AuthContextValue = {
  accessToken: string | null;
  isAuthenticated: boolean;
  session: AuthSession | null;
  setSession: (session: AuthSession) => void;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
