import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

import { useAuth } from './AuthProvider';

/**
 * Supabase setzt die Session beim Callback automatisch (detectSessionInUrl: true).
 * Wir warten kurz auf die Session und routen weiter.
 */
export function AuthCallbackPage() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    navigate(session ? '/' : '/login', { replace: true });
  }, [session, loading, navigate]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-3 text-ink-muted">
        <Loader2 className="size-5 animate-spin" aria-hidden />
        <span>Login wird abgeschlossen …</span>
      </div>
    </div>
  );
}
