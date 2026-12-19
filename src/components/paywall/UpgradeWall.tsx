import Link from 'next/link';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { getParcoursOfferSafe, formatEuros } from '@/lib/parcours-offer';
import {
  FREE_PREVIEW_COUNT,
  SAV_COURSE_COUNT,
} from '@/content/parcours-technicien-sav';

// Mur d'achat affiché à la place des onglets réservés (quiz, examens,
// diagnostics, tuteur, progression…) tant que l'élève n'a pas acheté le
// parcours. Le layout `(app)/(locked)` appelle ce composant côté serveur.
const BENEFITS = [
  `Les ${SAV_COURSE_COUNT} cours du parcours, semaine par semaine`,
  'Quiz, examens blancs et diagnostics interactifs',
  'Tuteur IA, mode technicien et mode client',
  'Progression, glossaire, base de connaissances et benchmarks',
  'Attestation de réussite (non officielle)',
];

export async function UpgradeWall({ feature }: { feature?: string }) {
  const offer = await getParcoursOfferSafe();

  return (
    <div className="flex min-h-[60vh] items-center justify-center py-6">
      <section className="module-frame anim-rise w-full max-w-xl text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-border bg-bg-soft">
          <Lock className="h-5 w-5 text-accent" aria-hidden="true" />
        </div>

        <div className="module-eyebrow mt-4">Réservé aux élèves</div>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-text">
          {feature ?? 'Cette partie est réservée aux élèves du parcours'}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Tant que tu n&apos;as pas acheté le parcours, tu as accès aux cours de base
          et aux {FREE_PREVIEW_COUNT} premières leçons offertes. Un seul paiement,
          accès permanent.
        </p>

        <ul className="mx-auto mt-5 max-w-sm space-y-2 text-left">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2 text-sm text-text-soft">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 rounded-xl border border-border bg-bg-soft/70 p-4">
          {offer.earlyBird ? (
            <>
              <div className="flex items-baseline justify-center gap-2">
                <span className="font-display text-3xl font-semibold tabular-nums text-text">
                  {formatEuros(offer.earlyAmount)}
                </span>
                <span className="text-sm text-faint line-through tabular-nums">
                  {formatEuros(offer.standardAmount)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                Les 10 premiers paient {formatEuros(offer.earlyAmount)} au lieu de{' '}
                {formatEuros(offer.standardAmount)}.
              </p>
            </>
          ) : (
            <>
              <div className="font-display text-3xl font-semibold tabular-nums text-text">
                {formatEuros(offer.amount)}
              </div>
              <p className="mt-1 text-xs text-muted">
                Paiement unique, accès permanent au parcours.
              </p>
            </>
          )}

          <Link
            href="/parcours-technicien-sav#tarif"
            className="btn-primary mt-4 w-full justify-center"
          >
            Acheter le parcours — {formatEuros(offer.amount)}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/cours"
            className="mt-2 inline-block text-xs font-medium text-accent hover:underline underline-offset-4"
          >
            Voir les {FREE_PREVIEW_COUNT} leçons offertes
          </Link>
        </div>
      </section>
    </div>
  );
}