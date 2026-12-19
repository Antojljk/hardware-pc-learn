import type { Metadata } from 'next';
import Link from 'next/link';
import { Lock, ArrowRight } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { formatEuros, getParcoursOfferSafe } from '@/lib/parcours-offer';
import { LogoutButton } from './LogoutButton';

export const metadata: Metadata = {
  title: 'Accès réservé',
  description: "L'espace de formation HardwarePC est réservé aux élèves du parcours Technicien SAV.",
  robots: { index: false, follow: false },
};

export const revalidate = 60;

export default async function EarlyAccessPage() {
  const user = await getCurrentUser();
  const offer = await getParcoursOfferSafe();
  const priceLabel = formatEuros(offer.amount);
  const placeWord = offer.remaining > 1 ? 'places' : 'place';

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      <header className="border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="font-display text-lg font-semibold tracking-tight">
            HardwarePC
          </Link>
          <Link href="/parcours-technicien-sav" className="text-sm text-muted hover:text-text transition-colors">
            Découvrir le parcours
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
              <span>Accès réservé aux élèves</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.1]">
              Ton compte n&apos;a pas encore accès à l&apos;espace.
            </h1>
            <p className="text-muted text-[15px] mt-3 leading-relaxed">
              L&apos;espace de formation (cours, quiz, examens, diagnostics) est
              réservé aux élèves du parcours Technicien SAV. Réserve ta place :
              tu entres dans l&apos;espace dès le paiement validé.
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
                  Ce compte n&apos;a pas encore de place réservée. Si tu viens de
                  payer, attends quelques secondes puis recharge la page.
                </p>
              </div>
            </section>
          ) : (
            <section className="info-banner anim-rise anim-rise-1">
              <div className="flex-1 min-w-0">
                <div className="text-xs text-muted uppercase tracking-[0.14em] font-semibold mb-1">
                  Déjà élève ?
                </div>
                <p className="text-sm text-muted leading-relaxed">
                  Connecte-toi avec ton compte pour retrouver ton espace personnel.
                </p>
              </div>
            </section>
          )}

          {offer.earlyBird ? (
            <p className="text-xs text-muted anim-rise anim-rise-1">
              Early bird : il reste {offer.remaining} {placeWord} à{' '}
              {formatEuros(offer.earlyAmount)}, ensuite le tarif passe à{' '}
              {formatEuros(offer.standardAmount)}.
            </p>
          ) : null}

          <div className="flex flex-col sm:flex-row gap-2.5 anim-rise anim-rise-2">
            <Link href="/parcours-technicien-sav#tarif" className="btn-primary">
              Réserver ma place — {priceLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
            {user ? (
              <LogoutButton />
            ) : (
              <Link href="/auth" className="btn-outline">
                Se connecter avec un autre compte
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}