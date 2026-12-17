'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function WaitlistForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'loading') return;

    const form = event.currentTarget;
    const data = new FormData(form);

    setStatus('loading');
    setError('');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.get('email'),
          name: data.get('name'),
          website: data.get('website'),
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          payload?.error ?? 'Une erreur est survenue. Réessaie dans un instant.',
        );
      }

      form.reset();
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Une erreur est survenue. Réessaie dans un instant.',
      );
    }
  }

  if (status === 'success') {
    return (
      <div className="pv-form-success" role="status">
        <CheckCircle2 className="pv-form-success-icon" aria-hidden="true" />
        <div>
          <strong>C&apos;est noté, tu es sur la liste.</strong>
          <p>
            Les 10 places early bird sont limitées. On t&apos;écrit en priorité
            pour les prochaines places et les nouveautés du parcours.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="pv-form" onSubmit={handleSubmit} noValidate>
      <div className="pv-form-row">
        <label className="pv-field">
          <span className="pv-field-label">Email</span>
          <input
            type="email"
            name="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="toi@exemple.com"
          />
        </label>
        <label className="pv-field">
          <span className="pv-field-label">
            Prénom <span className="pv-field-optional">(facultatif)</span>
          </span>
          <input
            type="text"
            name="name"
            maxLength={80}
            autoComplete="given-name"
            placeholder="Alex"
          />
        </label>
      </div>

      {/* Champ piège : invisible pour un humain, rempli par les bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="pv-honeypot"
        aria-hidden="true"
      />

      {status === 'error' && (
        <p className="pv-form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="l-m-btn pv-form-submit" disabled={status === 'loading'}>
        {status === 'loading' ? (
          <>
            <Loader2 className="pv-icon pv-spin" aria-hidden="true" />
            Inscription…
          </>
        ) : (
          <>
            Je rejoins la liste d&apos;attente
            <ArrowRight className="pv-icon" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="pv-form-note">
        Pas de carte bancaire. Ton email sert uniquement à t&apos;avertir de
        l&apos;ouverture du parcours — désinscription en un clic.
      </p>
    </form>
  );
}