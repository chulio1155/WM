import { CalendarDays, Sparkles, Trophy } from 'lucide-react';

import { useProfile } from '@/features/profile/useProfile';
import { DEPARTMENT_LABELS } from '@/features/profile/types';

export function DashboardPage() {
  const { state } = useProfile();
  const profile = state.status === 'ready' ? state.profile : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Willkommen{profile ? `, ${profile.display_name}` : ''} 👋
        </h1>
        {profile && (
          <p className="mt-0.5 text-xs uppercase tracking-wide text-ink-subtle">
            {DEPARTMENT_LABELS[profile.department]}
          </p>
        )}
        <p className="mt-1 text-sm text-ink-muted">
          Hier laufen Spielplan, deine Tipps und das Live-Ranking zusammen.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <CalendarDays className="size-5 text-brand" aria-hidden />
          <h2 className="mt-3 text-sm font-semibold text-ink">Nächste Spiele</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Wird in Woche 1/2 angeschlossen, sobald der Spielplan importiert ist.
          </p>
        </div>
        <div className="card">
          <Trophy className="size-5 text-brand" aria-hidden />
          <h2 className="mt-3 text-sm font-semibold text-ink">Dein Ranking</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Punkte und Tendenz erscheinen, sobald Tipps ausgewertet sind.
          </p>
        </div>
        <div className="card">
          <Sparkles className="size-5 text-brand" aria-hidden />
          <h2 className="mt-3 text-sm font-semibold text-ink">Turnier-Tipps</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Weltmeister, Vizemeister und Top-Scorer setzt du vor Spiel 1.
          </p>
        </div>
      </div>
    </div>
  );
}
