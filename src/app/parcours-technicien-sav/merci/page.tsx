import Link from 'next/link';
import type { Metadata } from 'next';
import '@/components/landing/landing.css';

export const metadata: Metadata = {
  title: 'Merci, ta place est réservée — Hardware PC Learn',
  robots: { index: false, follow: false },
};

// Page de retour après le paiement Stripe. Le webhook active l'accès (plan
// ULTIMATE) en quelques secondes ; cette page explique quoi faire ensuite.
export default function MerciPage() {
  return (
    <main className="l-landing">
      <div
        className="l-container"
        style={{ maxWidth: 560, paddingTop: 72, paddingBottom: 72 }}
      >
        <div className="card p-8 space-y-6 text-center">
          <div
            aria-hidden="true"
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              color: '#1D4ED8',
              margin: '0 auto',
            }}
          >
            ✓
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-semibold text-2xl text-text">
              Merci, ta place est réservée !
            </h1>
            <p className="text-muted">
              Ton paiement a bien été reçu. L&apos;accès au parcours complet est
              activé automatiquement en quelques secondes.
            </p>
          </div>

          <div className="text-left text-sm text-muted bg-bg-elev border border-border rounded-lg px-4 py-3 space-y-2">
            <p>
              <strong className="text-text">1.</strong> Un reçu Stripe arrive par
              email.
            </p>
            <p>
              <strong className="text-text">2.</strong> Rends-toi sur ton tableau
              de bord : les 12 modules sont débloqués.
            </p>
            <p>
              <strong className="text-text">3.</strong> Une question ? Écris à{' '}
              <a href="mailto:contact@hardwarepclearn.fr" className="text-accent hover:underline">
                contact@hardwarepclearn.fr
              </a>
              .
            </p>
          </div>

          <Link href="/dashboard" className="btn-primary inline-block">
            Aller à mon tableau de bord
          </Link>
        </div>
      </div>
    </main>
  );
}