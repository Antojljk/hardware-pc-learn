import Link from 'next/link';
import { Check } from 'lucide-react';

const FEATURES = [
  '12 modules sur 12 semaines (~4 h/semaine)',
  'Les 39 cours réorganisés autour du métier SAV',
  'Quiz, examens blancs et diagnostics guidés',
  '3 études de cas SAV concrètes',
  'Mode technicien et mode client',
  'Attestation de réussite (non officielle)',
  'Accès permanent, sans abonnement',
];

export function PricingCTA() {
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
              Pas d&apos;abonnement, pas de formules à comparer. Tu réserves le
              parcours complet et tu le gardes.
            </p>
          </header>

          {/* Offre unique — parcours Technicien SAV, early bird */}
          <div className="l-pricing-cta-lifetime">
            <div className="l-pricing-cta-lifetime-text">
              <span className="l-pricing-cta-lifetime-eyebrow">
                <span className="l-pricing-cta-lifetime-eyebrow-dot" aria-hidden="true" />
                Early bird — 10 places
              </span>
              <h3 className="l-pricing-cta-lifetime-title">
                Devenir technicien SAV <em>en 12 semaines</em>.
              </h3>
              <p className="l-pricing-cta-lifetime-desc">
                Un parcours guidé de la panne à la restitution client :
                matériel, montage, diagnostic, intervention et relation client.
                Les 39 cours réorganisés en 12 modules, avec quiz, examens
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
              <div className="l-pricing-cta-lifetime-amount">49 €</div>
              <div className="l-pricing-cta-lifetime-period">
                au lieu de 99 € · paiement unique
              </div>
              <Link
                href="/parcours-technicien-sav"
                className="l-pricing-cta-lifetime-btn"
              >
                Réserver ma place
              </Link>
              <p className="l-pricing-cta-lifetime-guarantee">
                8 leçons offertes pour commencer
              </p>
            </div>
          </div>

          <div className="l-pricing-cta-actions">
            <Link href="/parcours-technicien-sav" className="l-m-btn l-pricing-cta-primary">
              Découvrir le parcours
            </Link>
            <Link href="/auth" className="l-m-btn-outline l-pricing-cta-secondary">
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