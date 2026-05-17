import { startTransition, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerUser } from '../lib/api';

type FeedbackState = {
  message: string | null;
  tone: 'error' | 'success' | 'info';
};

export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, setSession } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [registerFeedback, setRegisterFeedback] = useState<FeedbackState>({
    message: null,
    tone: 'info',
  });
  const [loginFeedback, setLoginFeedback] = useState<FeedbackState>({
    message: null,
    tone: 'info',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    startTransition(() => {
      navigate('/dashboard', { replace: true });
    });
  }, [isAuthenticated, navigate]);

  async function handleRegister(values: Record<string, string>) {
    setRegistering(true);
    setRegisterFeedback({ message: null, tone: 'info' });

    try {
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      setRegisterFeedback({
        message: 'Account created. Use the login form to open the dashboard.',
        tone: 'success',
      });
    } catch (error) {
      setRegisterFeedback({
        message: error instanceof Error ? error.message : 'Failed to register user',
        tone: 'error',
      });
    } finally {
      setRegistering(false);
    }
  }

  async function handleLogin(values: Record<string, string>) {
    setLoggingIn(true);
    setLoginFeedback({ message: null, tone: 'info' });

    try {
      const session = await loginUser({
        email: values.email,
        password: values.password,
      });

      setSession(session);
      setLoginFeedback({ message: 'Login successful. Redirecting to the dashboard.', tone: 'success' });
    } catch (error) {
      setLoginFeedback({
        message: error instanceof Error ? error.message : 'Failed to login',
        tone: 'error',
      });
    } finally {
      setLoggingIn(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-center gap-8">
        <section className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
          <div className="panel overflow-hidden p-8 sm:p-10">
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300/80">Lead management system</p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Close the gap between lead capture and lead action.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                This frontend connects to the existing LMS backend for registration, login, and full lead lifecycle management. Start with an account, then move directly into a searchable, filterable dashboard.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-2xl font-semibold text-white">Auth</div>
                <p className="mt-2 text-sm text-slate-400">Register, login, persist session state, and protect the dashboard route.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-2xl font-semibold text-white">CRUD</div>
                <p className="mt-2 text-sm text-slate-400">Create, inspect, update, and delete leads without leaving the dashboard shell.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-2xl font-semibold text-white">Browse</div>
                <p className="mt-2 text-sm text-slate-400">Use search, filters, sorting, and pagination against backend-supported query params.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-1">
            <AuthForm
              description="Create an account against the backend register API."
              fields={[
                { label: 'Name', name: 'name', placeholder: 'Dhruv', type: 'text', autoComplete: 'name' },
                { label: 'Email', name: 'email', placeholder: 'dhruv@example.com', type: 'email', autoComplete: 'email' },
                {
                  label: 'Password',
                  name: 'password',
                  placeholder: 'At least 6 characters',
                  type: 'password',
                  autoComplete: 'new-password',
                },
              ]}
              footer="Registration creates the user account, but does not log you in automatically because the backend returns the token only from the login endpoint."
              isSubmitting={registering}
              onSubmit={handleRegister}
              statusMessage={registerFeedback.message}
              statusTone={registerFeedback.tone}
              submitLabel="Register"
              title="Create account"
            />

            <AuthForm
              description="Authenticate with the backend login API and persist the session locally."
              fields={[
                { label: 'Email', name: 'email', placeholder: 'dhruv@example.com', type: 'email', autoComplete: 'email' },
                {
                  label: 'Password',
                  name: 'password',
                  placeholder: 'secret123',
                  type: 'password',
                  autoComplete: 'current-password',
                },
              ]}
              isSubmitting={loggingIn}
              onSubmit={handleLogin}
              statusMessage={loginFeedback.message}
              statusTone={loginFeedback.tone}
              submitLabel="Login"
              title="Open dashboard"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
