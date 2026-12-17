'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Bouton d'achat du parcours. Crée une session Stripe côté serveur puis
// redirige vers le paiement. Un visiteur non connecté est envoyé vers /auth.
export function BuyButton({
  className = 'l-m-btn',
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/stripe/parcours', { method: 'POST' });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.push('/auth');
        return;
      }
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Paiement indisponible pour le moment.');
        return;
      }

      window.location.href = data.url;
    } catch {
      setError('Erreur réseau. Réessaie.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" onClick={buy} disabled={loading} className={className}>
        {loading ? 'Redirection…' : children}
      </button>
      {error && (
        <p className="pv-price-note" role="alert">
          {error}
        </p>
      )}
    </>
  );
}