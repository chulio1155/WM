import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { useProfile } from '@/features/profile/useProfile';

/**
 * Wrapper unter ProtectedRoute: wenn der User noch kein Profil hat,
 * leiten wir auf /onboarding um. Bei Fehler zeigen wir eine schlichte Meldung.
 */
export function RequireProfile({ children }: { children: ReactNode }) {
  const { state } = useProfile();

  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-5 animate-spin text-ink-muted" aria-hidden />
      </div>
    );
  }

  if (state.status === 'missing') {
    return <Navigate to="/onboarding" replace />;
  }

  if (state.status === 'error') {
    return (
      <div className="mx-auto max-w-md p-6 text-center text-sm text-ink-muted">
        Profil konnte nicht geladen werden: {state.error}
      </div>
    );
  }

  return <>{children}</>;
}
