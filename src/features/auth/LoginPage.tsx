import { useState, type FormEvent } from 'react';
import { Mail, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

import { env } from '@/lib/env';
import { supabase } from '@/lib/supabaseClient';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allowedDomain = env.allowedEmailDomain;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const normalized = email.trim().toLowerCase();
    if (!normalized.endsWith(`@${allowedDomain}`)) {
      setStatus('error');
      setErrorMsg(`Nur E-Mail-Adressen mit @${allowedDomain} sind zugelassen.`);
      return;
    }

    setStatus('sending');
    const { error } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setStatus('error');
      setErrorMsg(error.message);
      return;
    }
    setStatus('sent');
  };

  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-md flex-col justify-center px-4">
      <div className="card">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {env.tournamentName} Tippspiel
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Login per Magic-Link – nur für{' '}
            <span className="font-semibold text-ink">@{allowedDomain}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink">
              E-Mail-Adresse
            </span>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle"
                aria-hidden
              />
              <input
                type="email"
                required
                autoFocus
                autoComplete="email"
                className="input pl-9"
                placeholder={`max.muster@${allowedDomain}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === 'sending' || status === 'sent'}
              />
            </div>
          </label>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={status === 'sending' || status === 'sent'}
          >
            {status === 'sending' && (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            )}
            {status === 'sent' ? 'Mail unterwegs' : 'Magic-Link senden'}
          </button>
        </form>

        {status === 'sent' && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-xl bg-success/10 p-3 text-sm text-ink"
          >
            <CheckCircle2 className="mt-0.5 size-4 text-success" aria-hidden />
            <div>
              <p className="font-medium">Mail unterwegs!</p>
              <p className="text-ink-muted">
                Schau in dein Postfach und klick den Link. Tab kann offen bleiben.
              </p>
            </div>
          </div>
        )}

        {status === 'error' && errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-sm text-ink"
          >
            <AlertTriangle className="mt-0.5 size-4 text-danger" aria-hidden />
            <p>{errorMsg}</p>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-ink-subtle">
          Mit dem Login bestätigst du, dass die Teilnahme freiwillig ist und du
          unsere Datenschutzhinweise gelesen hast.
        </p>
      </div>
    </div>
  );
}
