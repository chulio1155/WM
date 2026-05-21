import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Sparkles } from 'lucide-react';
import clsx from 'clsx';

import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabaseClient';
import type { Department } from '@/lib/database.types';

import { DEPARTMENTS, DEPARTMENT_LABELS } from './types';
import { useProfile } from './useProfile';

/**
 * Erste Profil-Anlage nach erstem Magic-Link-Login.
 * Pflichtfelder: Anzeigename + Abteilung. Abteilung wird via RLS gelockt
 * (department_locked default true). Nur Admins können sie später ändern.
 */
export function OnboardingPage() {
  const { user } = useAuth();
  const { refresh } = useProfile();
  const navigate = useNavigate();

  const defaultName = user?.email ? user.email.split('@')[0] : '';
  const [displayName, setDisplayName] = useState(defaultName);
  const [department, setDepartment] = useState<Department | ''>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Du bist nicht eingeloggt.');
      return;
    }
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setError('Bitte gib einen Anzeigenamen mit mindestens 2 Zeichen ein.');
      return;
    }
    if (!department) {
      setError('Bitte wähle deine Abteilung aus.');
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase.from('profiles').insert({
      id: user.id,
      display_name: trimmed,
      department,
      role: 'user',
    });

    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      return;
    }

    await refresh();
    navigate('/', { replace: true });
  };

  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-lg flex-col justify-center px-4 py-8">
      <div className="card">
        <div className="mb-6 flex items-start gap-3">
          <div className="rounded-xl bg-brand/10 p-2 text-brand">
            <Sparkles className="size-5" aria-hidden />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-ink">
              Willkommen beim Tippspiel!
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Kurzes Onboarding: Anzeigename und Abteilung – dann geht's direkt
              zum Tippen.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink">
              Anzeigename
            </span>
            <input
              type="text"
              className="input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={40}
              required
              autoFocus
              autoComplete="nickname"
              disabled={submitting}
            />
            <span className="mt-1 block text-xs text-ink-subtle">
              So erscheint dein Name im Ranking. Änderbar im Profil.
            </span>
          </label>

          <fieldset className="space-y-2" disabled={submitting}>
            <legend className="text-sm font-medium text-ink">Abteilung</legend>
            <p className="text-xs text-ink-subtle">
              Bestimmt dein Abteilungs-Ranking. Nach dem Speichern nicht mehr
              durch dich selbst änderbar (nur Admin).
            </p>
            <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
              {DEPARTMENTS.map((d) => (
                <label
                  key={d}
                  className={clsx(
                    'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition',
                    department === d
                      ? 'border-brand bg-brand/10 text-ink'
                      : 'border-ink-subtle/30 text-ink-muted hover:border-brand/40 hover:bg-surface-muted',
                  )}
                >
                  <input
                    type="radio"
                    name="department"
                    value={d}
                    checked={department === d}
                    onChange={() => setDepartment(d)}
                    className="size-4 accent-brand"
                  />
                  <span>{DEPARTMENT_LABELS[d]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-sm text-ink"
            >
              <AlertTriangle
                className="mt-0.5 size-4 text-danger"
                aria-hidden
              />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {submitting ? 'Speichere …' : 'Profil anlegen & loslegen'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-ink-subtle">
          Eingeloggt als {user?.email}.
        </p>
      </div>
    </div>
  );
}
