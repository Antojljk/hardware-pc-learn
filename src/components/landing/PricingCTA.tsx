import Link from 'next/link';
import { Check } from 'lucide-react';
import { formatEuros, getParcoursOfferSafe } from '@/lib/parcours-offer';

const FEATURES = [
  '12 modules sur 12 semaines (~4 h/semaine)',
  'Les 47 cours réorganisés autour du métier SAV',
  'Quiz, examens blancs et diagnostics guidés',
  '3 études de cas SAV concrètes',
  'Mode technicien et mode client',
  'Attestation de réussite (non officielle)',
  'Accès permanent, sans abonnement',
];

// Prix lu en direct (même source que le paiement Stripe) : la page d'accueil
// affiche toujours le tarif réellement facturé.
export async function PricingCTA() {
  const offer = await getParcoursOfferSafe();
  const priceLabel = formatEuros(offer.amount);
  const standardLabel = formatEuros(offer.standardAmount);
  const placeWord = offer.remaining > 1 ? 'places' : 'place';

  return (
    <section data-l-section="pricing-cta" aria-labelledby="l-pricing-cta-title">
      <div className="l-container">
        <div className="l-pricing-cta-inner">
          <header className="l-pricing-cta-header">
            <span className="l-m-label">L&apos;offre</span>
            <h2 id="l-pricing-cta-title" className="l-pricing-cta-title">
              Un seul parcours. Un seul prix.
            </h2>
            <p className="l-pricing-cta-lede">
              Pas d&apos;abonnement, pas de formules à comparer : tu réserves le
              parcours complet, une fois, et tu le gardes.{' '}
              {offer.earlyBird
                ? `Early bird : ${priceLabel} pour les ${offer.limit} premières places, puis ${standardLabel}.`
                : `Tarif actuel : ${priceLabel}, paiement unique.`}
            </p>
          </header>

          {/* Offre unique — parcours Technicien SAV, early bird */}
          <div className="l-pricing-cta-lifetime">
            <div className="l-pricing-cta-lifetime-text">
              <span className="l-pricing-cta-lifetime-eyebrow">
                <span className="l-pricing-cta-lifetime-eyebrow-dot" aria-hidden="true" />
                {offer.earlyBird
                  ? `Early bird — ${offer.remaining} ${placeWord} restante${offer.remaining > 1 ? 's' : ''}`
                  : 'Tarif normal — places ouvertes'}
              </span>
              <h3 className="l-pricing-cta-lifetime-title">
                Devenir technicien SAV <em>en 12 semaines</em>.
              </h3>
              <p className="l-pricing-cta-lifetime-desc">
                Un parcours guidé de la panne à la restitution client :
                matériel, montage, diagnostic, intervention et relation client.
                Les 47 cours réorganisés en 12 modules, avec quiz, examens
                blancs et études de cas SAV.
              </p>
              <ul className="l-pricing-cta-lifetime-features">
                {FEATURES.map((f) => (
                  <li key={f} className="l-pricing-cta-lifetime-feature">
                    <Check className="l-pricing-cta-lifetime-feature-check" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="l-pricing-cta-lifetime-price-block">
              <div className="l-pricing-cta-lifetime-amount">{priceLabel}</div>
              <div className="l-pricing-cta-lifetime-period">
                {offer.earlyBird
                  ? `au lieu de ${standardLabel} · paiement unique`
                  : 'paiement unique · accès permanent'}
              </div>
              <Link
                href="/parcours-technicien-sav#tarif"
                className="l-pricing-cta-lifetime-btn"
              >
                Réserver ma place — {priceLabel}
              </Link>
              <p className="l-pricing-cta-lifetime-guarantee">
                <Link href="/cours">8 leçons offertes pour commencer</Link>
              </p>
            </div>
          </div>

          <div className="l-pricing-cta-actions">
            <Link href="/parcours-technicien-sav" className="l-m-btn l-pricing-cta-primary">
              Découvrir le parcours
            </Link>
            <Link href="/cours" className="l-m-btn-outline l-pricing-cta-secondary">
              Commencer gratuitement
            </Link>
          </div>
          <p className="l-pricing-cta-foot">
            Paiement unique · Accès permanent au parcours · Sans abonnement
          </p>
        </div>
      </div>
    </section>
  );
}