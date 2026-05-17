import type { AuthSession } from '../types/auth';

const AUTH_SESSION_KEY = 'lms.auth.session';

export function loadAuthSession(): AuthSession | null {
  const rawValue = window.localStorage.getItem(AUTH_SESSION_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<AuthSession>;

    if (!parsed.accessToken || !parsed.user?.id || !parsed.user?.email || !parsed.user?.name) {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }

    return {
      accessToken: parsed.accessToken,
      user: parsed.user,
    };
  } catch {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

export function saveAuthSession(session: AuthSession): void {
  window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function clearAuthSession(): void {
  window.localStorage.removeItem(AUTH_SESSION_KEY);
}
