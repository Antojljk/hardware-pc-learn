'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

type Mode = 'login' | 'register';

export function AuthForm() {
  const router = useRouter();
  const search = useSearchParams();
  const guestDefault = search.get('guest') === '1';
  const [mode, setMode] = useState<Mode>(guestDefault ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Étape 2 : code de vérification envoyé par email.
  const [step, setStep] = useState<'credentials' | 'code'>('credentials');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [code, setCode] = useState('');
  const [info, setInfo] = useState<string | null>(null);

  // Après connexion, on arrive directement sur les cours (et non plus sur le
  // tableau de bord) : le parcours est la page principale du site.
  function goToCourses() {
    router.push('/cours');
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/auth?action=${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'register' ? { email, username, password } : { identifier: email || username, password }
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? 'Erreur serveur'); return; }

      if (data.requires2fa) {
        // Connexion ou inscription : on demande le code reçu par email avant
        // d'ouvrir la session.
        setStep('code');
        setMaskedEmail(data.email ?? '');
        setCode('');
        setPassword('');
        setInfo(
          mode === 'register'
            ? 'Bienvenue ! Un code à 6 chiffres vient d’être envoyé par email pour valider votre inscription.'
            : 'Un code à 6 chiffres vient d’être envoyé par email.'
        );
        return;
      }

      goToCourses();
    } catch { setError('Erreur réseau'); }
    finally { setLoading(false); }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth?action=login-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? 'Code invalide.'); return; }
      goToCourses();
    } catch { setError('Erreur réseau'); }
    finally { setLoading(false); }
  }

  async function resend() {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth?action=resend-2fa', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? 'Envoi impossible.'); return; }
      setCode('');
      setInfo('Nouveau code envoyé par email.');
    } catch { setError('Erreur réseau'); }
    finally { setLoading(false); }
  }

  async function guest() {
    setLoading(true);
    try {
      const res = await fetch('/api/auth?action=guest', { method: 'POST' });
      if (!res.ok) { setError('Impossible de créer la session invité'); return; }
      goToCourses();
    } finally { setLoading(false); }
  }

  if (step === 'code') {
    return (
      <div className="card p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <h2 className="font-display font-semibold text-xl text-text">Vérification en deux étapes</h2>
          <p className="text-sm text-muted mt-2">
            Saisis le code à 6 chiffres envoyé à <span className="text-text">{maskedEmail}</span>.
          </p>
        </div>
        <form onSubmit={verify} className="space-y-3">
          <div>
            <label className="label">Code de vérification</label>
            <input
              className="input text-center text-lg tracking-[0.4em]"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              value={code}
              onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              autoFocus
              required
            />
          </div>
          {info && <div className="text-sm text-muted bg-bg-elev border border-border rounded-lg px-3 py-2">{info}</div>}
          {error && <div className="text-danger text-sm bg-danger/10 border border-danger/30 rounded-lg px-3 py-2">{error}</div>}
          <button className="btn-primary w-full" disabled={loading || code.length !== 6}>
            {loading ? '…' : 'Valider le code'}
          </button>
        </form>
        <div className="flex items-center justify-between text-sm">
          <button type="button" onClick={resend} disabled={loading} className="text-accent hover:underline">
            Renvoyer le code
          </button>
          <button
            type="button"
            onClick={() => { setStep('credentials'); setError(null); setInfo(null); setCode(''); }}
            disabled={loading}
            className="text-muted hover:text-text"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6 sm:p-8 space-y-5">
      <div className="flex bg-bg-elev rounded-full p-1 border border-border">
        {(['login', 'register'] as Mode[]).map(m => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`flex-1 py-2 rounded-full text-sm font-medium transition ${mode === m ? 'bg-accent text-[#001818]' : 'text-muted hover:text-text'}`}
          >
            {m === 'login' ? 'Connexion' : 'Inscription'}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-3">
        {mode === 'register' && (
          <div>
            <label className="label">Pseudo</label>
            <input className="input" value={username} onChange={e => setUsername(e.target.value)} required minLength={3} maxLength={24} />
          </div>
        )}
        <div>
          <label className="label">{mode === 'register' ? 'Email' : 'Email ou pseudo'}</label>
          <input className="input" type={mode === 'register' ? 'email' : 'text'} value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="label">Mot de passe</label>
          <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
        </div>
        {error && <div className="text-danger text-sm bg-danger/10 border border-danger/30 rounded-lg px-3 py-2">{error}</div>}
        <button className="btn-primary w-full" disabled={loading}>{loading ? '…' : mode === 'register' ? 'Créer mon compte' : 'Se connecter'}</button>
      </form>
      <div className="relative my-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div><div className="relative flex justify-center"><span className="bg-bg-soft px-2 text-xs text-muted">ou</span></div></div>
       <button onClick={guest} disabled={loading} className="btn-outline w-full">Continuer en invité</button>
     </div>
  );
}