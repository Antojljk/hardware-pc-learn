import type { Metadata } from 'next';
import Link from 'next/link';
import { Lock, ArrowRight } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { LogoutButton } from './LogoutButton';

export const metadata: Metadata = {
  title: 'Accès anticipé',
  description: 'Prévisualisation privée de la nouvelle offre HardwarePC.',
  robots: { index: false, follow: false },
};

export default async function EarlyAccessPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      <header className="border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="font-display text-lg font-semibold tracking-tight">
            HardwarePC
          </Link>
          <Link href="/parcours-technicien-sav" className="text-sm text-muted hover:text-text transition-colors">
            Découvrir l&apos;offre
          </Link>
        </div>
      </header>

      <main className="flex-1 grid place-items-center px-6 py-16">
        <div className="w-full max-w-lg space-y-5">
          <section className="module-hero">
            <div className="module-eyebrow mb-3 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg grid place-items-center bg-bg-elev border border-border">
                <Lock className="w-3.5 h-3.5" />
              </span>
              <span>Accès anticipé</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.1]">
              La nouvelle offre est en préparation.
            </h1>
            <p className="text-muted text-[15px] mt-3 leading-relaxed">
              Le parcours Technicien SAV est en cours de finalisation. En attendant
              l&apos;ouverture, l&apos;espace de formation est réservé à un compte
              de prévisualisation.
            </p>
          </section>

          {user ? (
            <section className="info-banner anim-rise anim-rise-1">
              <div className="flex-1 min-w-0">
                <div className="text-xs text-muted uppercase tracking-[0.14em] font-semibold mb-1">
                  Compte connecté
                </div>
                <p className="text-sm text-text break-all">{user.email}</p>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Ce compte n&apos;est pas encore autorisé à prévisualiser la nouvelle
                  offre. Déconnecte-toi pour utiliser un autre compte.
                </p>
              </div>
            </section>
          ) : (
            <section className="info-banner anim-rise anim-rise-1">
              <div className="flex-1 min-w-0">
                <div className="text-xs text-muted uppercase tracking-[0.14em] font-semibold mb-1">
                  Déjà inscrit ?
                </div>
                <p className="text-sm text-muted leading-relaxed">
                  Connecte-toi avec ton compte pour retrouver ton espace personnel
                  dès l&apos;ouverture officielle.
                </p>
              </div>
            </section>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 anim-rise anim-rise-2">
            {user ? (
              <LogoutButton />
            ) : (
              <Link href="/auth" className="btn-primary">
                Se connecter
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link href="/parcours-technicien-sav" className="btn-outline">
              Voir le parcours Technicien SAV
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}