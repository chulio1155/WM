import { NavLink, Outlet } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, LogOut, Trophy } from 'lucide-react';
import clsx from 'clsx';

import { env } from '@/lib/env';
import { useAuth } from '@/features/auth/AuthProvider';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/matches', label: 'Spiele', icon: CalendarDays, end: false },
  { to: '/ranking', label: 'Ranking', icon: Trophy, end: false },
];

export function AppLayout() {
  const { user, signOut } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted">
      <header className="sticky top-0 z-20 border-b border-ink-subtle/15 bg-surface/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-brand text-xs font-bold text-brand-fg">
              WM
            </span>
            <span className="text-sm font-semibold text-ink">
              {env.tournamentName} · Tippspiel
            </span>
          </NavLink>

          <div className="flex items-center gap-3 text-sm text-ink-muted">
            <span className="hidden sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-surface-muted"
              aria-label="Abmelden"
            >
              <LogOut className="size-4" aria-hidden />
              <span className="hidden sm:inline">Abmelden</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:pb-6">
        <Outlet />
      </main>

      {/* Mobile-Bottom-Nav */}
      <nav
        aria-label="Hauptnavigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-subtle/15 bg-surface/95 backdrop-blur sm:hidden"
      >
        <ul className="mx-auto grid max-w-5xl grid-cols-3">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  clsx(
                    'flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition',
                    isActive ? 'text-brand' : 'text-ink-muted hover:text-ink',
                  )
                }
              >
                <item.icon className="size-5" aria-hidden />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Desktop-Sub-Nav */}
      <nav
        aria-label="Hauptnavigation Desktop"
        className="hidden border-t border-ink-subtle/15 bg-surface sm:block"
      >
        <ul className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  clsx(
                    'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition',
                    isActive
                      ? 'bg-brand/10 text-brand'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                  )
                }
              >
                <item.icon className="size-4" aria-hidden />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
