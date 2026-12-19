// =============================================================================
// État verrouillé — affiché quand une fonctionnalité fait partie du parcours
// payant. Un seul produit : « Devenir technicien SAV en 12 semaines ».
// =============================================================================

import Link from 'next/link';
import { Lock, ArrowRight } from 'lucide-react';
import type { Plan as PrismaPlan } from '@prisma/client';
import type { PlanKey } from '@/lib/plans';
import { FREE_PREVIEW_COUNT } from '@/content/parcours-technicien-sav';

type Props = {
  feature: string;
  /** Conservés pour compatibilité avec les pages existantes (un seul produit). */
  required?: PlanKey;
  current?: PrismaPlan | null;
  /** Où envoyer le visiteur pour réserver (tarif du parcours par défaut). */
  upgradeHref?: string;
  /** Description courte de la fonctionnalité. */
  description?: string;
};

export function LockedState({
  feature,
  upgradeHref = '/parcours-technicien-sav#tarif',
  description,
}: Props) {
  return (
    <section className="module-frame anim-rise">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
        <div className="w-14 h-14 rounded-2xl grid place-items-center bg-bg-elev border border-border text-text shrink-0">
          <Lock className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="module-eyebrow">Réservé aux élèves</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-text">
            {feature}
          </h2>
          <p className="text-muted text-sm leading-relaxed">
            {description ??
              `Cette partie est réservée aux élèves du parcours Technicien SAV. Un seul paiement, accès permanent — et les ${FREE_PREVIEW_COUNT} premières leçons restent offertes.`}
          </p>
        </div>
        <div className="flex flex-col gap-2 w-full sm:w-auto">
          <Link href={upgradeHref} className="btn-primary">
            Acheter le parcours
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/cours"
            className="text-xs text-muted hover:text-text transition-colors text-center"
          >
            Voir les leçons offertes
          </Link>
        </div>
      </div>
    </section>
  );
}