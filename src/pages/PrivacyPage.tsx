export function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-6 px-4 py-10 text-ink">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Datenschutz</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Internes Mitarbeiter-Tippspiel der Immomio GmbH. Finalisierung nach
          Freigabe durch Datenschutzbeauftragten.
        </p>
      </header>

      <section className="space-y-2 text-sm">
        <h2 className="text-lg font-semibold">Welche Daten?</h2>
        <p>
          Name (aus E-Mail-Adresse abgeleitet), E-Mail-Adresse, gewählte
          Abteilung, abgegebene Tipps, errechnete Punkte. Optional ein Avatar.
        </p>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-lg font-semibold">Wo gespeichert?</h2>
        <p>
          Supabase (Postgres) in der EU-Region Frankfurt. Authentifizierung via
          Magic-Link – keine Passwörter werden gespeichert.
        </p>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-lg font-semibold">Freiwilligkeit</h2>
        <p>
          Die Teilnahme ist freiwillig. Es gibt keine Geldeinsätze und keine
          geldwerten Preise. Auf Wunsch werden alle Daten am Turnierende
          gelöscht, spätestens automatisch nach 12 Monaten.
        </p>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-lg font-semibold">Kontakt</h2>
        <p>
          Bei Fragen: Datenschutz-Anfragen an die interne People-Adresse oder
          direkt an den Datenschutzbeauftragten.
        </p>
      </section>
    </article>
  );
}
