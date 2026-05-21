import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-bold text-ink">Seite nicht gefunden</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Der Link existiert nicht oder ist veraltet.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Zur Startseite
      </Link>
    </div>
  );
}
