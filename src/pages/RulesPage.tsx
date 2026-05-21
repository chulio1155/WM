import { Link } from 'react-router-dom';

export function RulesPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-6 px-4 py-10 text-ink">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Spielregeln</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Stand: Woche 1. Endgültige Fassung folgt vor Launch.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Scoring</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Exakter Endstand: 6 Punkte</li>
          <li>Tordifferenz korrekt (z. B. 2:1 → 3:2): 4 Punkte</li>
          <li>Tendenz korrekt (Sieger/Unentschieden): 2 Punkte</li>
          <li>Daneben: 0 Punkte</li>
          <li>Ab Achtelfinale ×1,5 · ab Halbfinale ×2</li>
          <li>Joker (max. 3 pro Turnier): Punkte ×2</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Tiebreaker</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>Anzahl exakter Tipps</li>
          <li>Anzahl Tendenz-Tipps</li>
          <li>Anmeldedatum</li>
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Fairplay</h2>
        <p className="text-sm">
          Tipps sind bis 1 Minute vor Anpfiff editierbar. Fremde Tipps werden
          erst nach Anpfiff sichtbar. Manipulationen werden vom Admin-Team
          geprüft und protokolliert.
        </p>
      </section>

      <p className="text-sm">
        Mehr zum Datenschutz: <Link className="underline" to="/privacy">Datenschutz</Link>.
      </p>
    </article>
  );
}
