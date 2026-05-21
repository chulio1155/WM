import { CalendarDays, Sparkles, Trophy } from 'lucide-react';

import { useAuth } from '@/features/auth/AuthProvider';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Willkommen{user?.email ? `, ${user.email.split('@')[0]}` : ''} 👋
        </h1>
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
