import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Cog,
  Infinity as InfinityIcon,
  Layers,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import { WaitlistForm } from '@/components/prevente/WaitlistForm';
import { BuyButton } from '@/components/prevente/BuyButton';
import {
  formatEuros,
  getParcoursOfferSafe,
  type ParcoursOffer,
} from '@/lib/parcours-offer';
import {
  PARCOURS_TECHNICIEN_SAV,
  SAV_CASES,
  SAV_COURSE_COUNT,
  SAV_MODULES,
} from '@/content/parcours-technicien-sav';
import { SCENARIOS } from '@/content/diagnostics';
import '@/components/landing/landing.css';
import './prevente.css';

const SITE_URL = 'https://hardwarepclearn.fr';

const EXAM_COUNT = new Set(
  SAV_MODULES.map((module) => module.examSlug).filter(Boolean),
).size;

const LEVEL_LABELS: Record<string, string> = {
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
  expert: 'Expert',
};

export const metadata: Metadata = {
  title: 'Devenir technicien SAV en 12 semaines',
  description:
    'Un parcours métier de 12 semaines pour apprendre à diagnostiquer, réparer et expliquer une panne PC — 39 cours organisés, 10 diagnostics interactifs, 3 examens blancs et 3 études de cas.',
  alternates: {
    canonical: `${SITE_URL}/parcours-technicien-sav`,
  },
  openGraph: {
    title: 'Devenir technicien SAV en 12 semaines',
    description:
      'De la panne à la restitution client : matériel, montage, diagnostic, intervention et relation client.',
    url: `${SITE_URL}/parcours-technicien-sav`,
    type: 'website',
  },
};

// Le prix affiché suit les ventes réelles : on rafraîchit au plus toutes les
// 60 secondes pour que le passage à 99 € s'affiche rapidement.
export const revalidate = 60;

function courseSchema(offer: ParcoursOffer) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: PARCOURS_TECHNICIEN_SAV.title,
    description: PARCOURS_TECHNICIEN_SAV.tagline,
    url: `${SITE_URL}/parcours-technicien-sav`,
    provider: {
      '@type': 'Organization',
      name: 'Hardware PC Learn',
      url: SITE_URL,
    },
    offers: {
      '@type': 'Offer',
      price: String(offer.amount / 100),
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/parcours-technicien-sav`,
    },
  };
}

function PricePanel({
  offer,
  ariaLabel,
  children,
}: {
  offer: ParcoursOffer;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const placeWord = offer.remaining > 1 ? 'places' : 'place';

  return (
    <aside className="pv-price-card" aria-label={ariaLabel ?? 'Tarif du parcours'}>
      <span className="pv-price-badge">
        <Sparkles className="pv-icon" aria-hidden="true" />{' '}
        {offer.earlyBird
          ? `Early bird · ${offer.remaining} ${placeWord}`
          : 'Inscriptions ouvertes'}
      </span>
      <h2 className="pv-price-title">Le parcours complet</h2>
      <div className="pv-price-amount">
        {formatEuros(offer.amount)}
        {offer.earlyBird ? (
          <span className="pv-price-old">
            {formatEuros(offer.standardAmount)}
          </span>
        ) : null}
      </div>
      <p className="pv-price-sub">
        Paiement unique · Accès permanent au contenu
      </p>
      <ul className="pv-price-list">{children}</ul>
      <BuyButton className="l-m-btn pv-price-cta">
        Réserver ma place — {formatEuros(offer.amount)}
        <ArrowRight className="pv-icon" aria-hidden="true" />
      </BuyButton>
      <p className="pv-price-note">
        {offer.earlyBird
          ? `Il reste ${offer.remaining} ${placeWord} à ${formatEuros(
              offer.earlyAmount,
            )}, ensuite le tarif passe à ${formatEuros(offer.standardAmount)}. Paiement sécurisé via Stripe (une seule fois), géré par un adulte responsable du compte.`
          : `L'early bird est terminé : le parcours est vendu à son tarif normal. Paiement sécurisé via Stripe (une seule fois), géré par un adulte responsable du compte.`}
      </p>
    </aside>
  );
}

export default async function PreventeTechnicienSavPage() {
  const offer = await getParcoursOfferSafe();
  const priceLabel = formatEuros(offer.amount);

  return (
    <div className="l-landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema(offer)) }}
      />

      <header className="pv-nav">
        <div className="l-container pv-nav-inner">
          <Link href="/" className="pv-logo">
            <span className="pv-logo-dot" aria-hidden="true" />
            Hardware PC Learn
          </Link>
          <div className="pv-nav-right">
            <nav className="pv-nav-links" aria-label="Sections de la page">
              <a href="#programme" className="pv-nav-link">
                Programme
              </a>
              <a href="#tarif" className="pv-nav-link">
                Tarif
              </a>
              <a href="#faq" className="pv-nav-link">
                FAQ
              </a>
            </nav>
            <a href="#tarif" className="l-m-btn pv-btn-sm">
              Réserver ma place
              <ArrowRight className="pv-icon" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* ---------------------------------------------------------------- */}
        {/* Hero                                                              */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-hero">
          <div className="l-container pv-hero-grid">
            <div>
              <p className="pv-eyebrow">Parcours métier · Inscriptions ouvertes</p>
              <h1>Devenir technicien SAV en 12 semaines</h1>
              <p className="pv-hero-lede">
                De la panne à la restitution client : matériel, montage,
                diagnostic, intervention et relation client. Un seul programme
                structuré, construit à partir de 39 cours déjà en ligne.
              </p>

              <div className="pv-badges">
                <span className="pv-chip">
                  <Clock3 className="pv-icon" aria-hidden="true" /> 12 semaines
                </span>
                <span className="pv-chip">4 h / semaine</span>
                <span className="pv-chip">
                  <BookOpen className="pv-icon" aria-hidden="true" />{' '}
                  {SAV_COURSE_COUNT} cours organisés
                </span>
                <span className="pv-chip">
                  <Award className="pv-icon" aria-hidden="true" /> {EXAM_COUNT}{' '}
                  examens blancs
                </span>
              </div>

              <div className="pv-cta-row">
                <BuyButton className="l-m-btn">
                  Réserver ma place — {priceLabel}
                  <ArrowRight className="pv-icon" aria-hidden="true" />
                </BuyButton>
                <a href="#programme" className="l-m-btn l-m-btn-outline">
                  Voir le programme
                </a>
              </div>

              <p className="pv-hero-note">
                <ShieldCheck className="pv-icon" aria-hidden="true" />
                Paiement unique · Sans abonnement · Accès permanent
              </p>
            </div>

            <PricePanel offer={offer} ariaLabel="Tarif du parcours">
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                {SAV_COURSE_COUNT} cours répartis sur 12 semaines
              </li>
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                {SCENARIOS.length} diagnostics interactifs
              </li>
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                {EXAM_COUNT} examens blancs + {SAV_CASES.length} études de cas
              </li>
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                Attestation de réussite (non officielle)
              </li>
            </PricePanel>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Pourquoi ce parcours                                              */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-section">
          <div className="l-container">
            <div className="pv-section-head">
              <p className="pv-eyebrow">Le problème</p>
              <h2>
                Réparer un PC ne suffit pas pour être appelé technicien
              </h2>
              <p>
                Savoir monter une machine ne veut pas dire savoir diagnostiquer
                une panne, la documenter et l&apos;expliquer à quelqu&apos;un
                qui n&apos;y connaît rien. C&apos;est exactement là que la
                plupart des autodidactes bloquent.
              </p>
            </div>

            <div className="pv-grid-3">
              <article className="pv-card">
                <span className="pv-card-icon">
                  <Wrench className="pv-icon" aria-hidden="true" />
                </span>
                <h3>Une méthode de diagnostic</h3>
                <p>
                  Partir des symptômes, formuler des hypothèses, tester dans le
                  bon ordre et s&apos;arrêter avant de tout remplacer. Chaque
                  semaine s&apos;appuie sur un cas concret.
                </p>
              </article>
              <article className="pv-card">
                <span className="pv-card-icon">
                  <Cog className="pv-icon" aria-hidden="true" />
                </span>
                <h3>Des gestes vérifiés</h3>
                <p>
                  Montage, POST, BIOS, mémoire, stockage, alimentation :
                  comprendre ce que chaque geste change et quelles erreurs
                  créent des pannes difficiles à trouver.
                </p>
              </article>
              <article className="pv-card">
                <span className="pv-card-icon">
                  <UserRound className="pv-icon" aria-hidden="true" />
                </span>
                <h3>La relation client</h3>
                <p>
                  Écouter, reformuler, annoncer un délai ou une mauvaise
                  nouvelle, restituer une intervention sans jargon. C&apos;est
                  ce qui transforme un bricoleur en technicien.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Programme                                                         */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-section pv-anchor" id="programme">
          <div className="l-container">
            <div className="pv-section-head">
              <p className="pv-eyebrow">Le programme</p>
              <h2>12 semaines, une compétence par semaine</h2>
              <p>
                Chaque semaine combine des cours existants, un atelier pratique,
                un angle relation client et un livrable concret. Le programme
                se termine par trois interventions complètes et un examen
                blanc de niveau technicien.
              </p>
            </div>

            <div className="pv-weeks">
              {SAV_MODULES.map((module) => (
                <article key={module.slug} className="pv-week">
                  <div className="pv-week-top">
                    <span className="pv-week-label">Semaine {module.week}</span>
                    <span className="pv-week-meta">
                      {module.courseSlugs.length > 0
                        ? `${module.courseSlugs.length} cours`
                        : 'Capstone'}
                    </span>
                  </div>
                  <h3>{module.title}</h3>
                  <p>{module.objective}</p>
                </article>
              ))}
            </div>

            <div className="pv-cases">
              {SAV_CASES.map((studyCase) => (
                <article key={studyCase.slug} className="pv-case">
                  <span className="pv-case-level">
                    {LEVEL_LABELS[studyCase.level] ?? studyCase.level}
                  </span>
                  <h3>{studyCase.title}</h3>
                  <p>{studyCase.context}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Pour qui / pas pour qui                                           */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-section">
          <div className="l-container">
            <div className="pv-section-head">
              <p className="pv-eyebrow">Est-ce fait pour toi ?</p>
              <h2>Un cadre honnête, pas une promesse magique</h2>
            </div>

            <div className="pv-compare">
              <div className="pv-compare-card pv-compare-card--yes">
                <h3>
                  <CheckCircle2 className="pv-icon" aria-hidden="true" /> C&apos;est
                  pour toi si…
                </h3>
                <ul>
                  <li>
                    <CheckCircle2 className="pv-icon" aria-hidden="true" />
                    Tu veux apprendre à diagnostiquer, réparer et expliquer une
                    panne PC, pas seulement monter une machine.
                  </li>
                  <li>
                    <CheckCircle2 className="pv-icon" aria-hidden="true" />
                    Tu peux consacrer environ 4 heures par semaine pendant 12
                    semaines.
                  </li>
                  <li>
                    <CheckCircle2 className="pv-icon" aria-hidden="true" />
                    Tu préfères une méthode ordonnée à des vidéos éparpillées.
                  </li>
                  <li>
                    <CheckCircle2 className="pv-icon" aria-hidden="true" />
                    Tu envisages de rendre un service facturé, un stage ou un
                    premier poste en SAV.
                  </li>
                </ul>
              </div>

              <div className="pv-compare-card pv-compare-card--no">
                <h3>
                  <X className="pv-icon" aria-hidden="true" /> Ce n&apos;est pas
                  pour toi si…
                </h3>
                <ul>
                  <li>
                    <X className="pv-icon" aria-hidden="true" />
                    Tu cherches un diplôme officiel ou une certification
                    reconnue par l&apos;État.
                  </li>
                  <li>
                    <X className="pv-icon" aria-hidden="true" />
                    Tu veux construire un PC gaming haut de gamme : le parcours
                    parle de dépannage, pas d&apos;optimisation extrême.
                  </li>
                  <li>
                    <X className="pv-icon" aria-hidden="true" />
                    Tu attendais une garantie d&apos;emploi : ce parcours
                    prépare, il ne recrute pas.
                  </li>
                  <li>
                    <X className="pv-icon" aria-hidden="true" />
                    Tu ne veux pratiquer sur aucune machine, même hors boîtier.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Contenu inclus                                                    */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-section">
          <div className="l-container">
            <div className="pv-section-head">
              <p className="pv-eyebrow">Ce qui est inclus</p>
              <h2>Tout le matériel du parcours, organisé</h2>
            </div>

            <div className="pv-grid-3">
              <article className="pv-card">
                <span className="pv-card-icon">
                  <BookOpen className="pv-icon" aria-hidden="true" />
                </span>
                <h3>{SAV_COURSE_COUNT} cours</h3>
                <p>
                  Les cours du catalogue réorganisés selon une progression
                  métier, du vocabulaire de base jusqu&apos;à la restitution
                  client.
                </p>
              </article>
              <article className="pv-card">
                <span className="pv-card-icon">
                  <Layers className="pv-icon" aria-hidden="true" />
                </span>
                <h3>{SCENARIOS.length} diagnostics</h3>
                <p>
                  Des scénarios interactifs à étapes, notés, pour t&apos;entraîner
                  à raisonner sur une machine qui ne fonctionne pas.
                </p>
              </article>
              <article className="pv-card">
                <span className="pv-card-icon">
                  <Award className="pv-icon" aria-hidden="true" />
                </span>
                <h3>{EXAM_COUNT} examens blancs</h3>
                <p>
                  Trois contrôles chronométrés, du niveau débutant à technicien,
                  pour mesurer ta progression avant la fin du parcours.
                </p>
              </article>
              <article className="pv-card">
                <span className="pv-card-icon">
                  <ClipboardCheck className="pv-icon" aria-hidden="true" />
                </span>
                <h3>{SAV_CASES.length} études de cas</h3>
                <p>
                  Trois interventions complètes avec indices, diagnostic attendu
                  et vérification de ta solution.
                </p>
              </article>
              <article className="pv-card">
                <span className="pv-card-icon">
                  <CheckCircle2 className="pv-icon" aria-hidden="true" />
                </span>
                <h3>Attestation de réussite</h3>
                <p>
                  Une attestation personnelle délivrée après l&apos;examen
                  final. Elle indique ta réussite au parcours, sans se faire
                  passer pour un diplôme officiel.
                </p>
              </article>
              <article className="pv-card">
                <span className="pv-card-icon">
                  <InfinityIcon className="pv-icon" aria-hidden="true" />
                </span>
                <h3>Accès permanent</h3>
                <p>
                  Un paiement unique, pas d&apos;abonnement. Les mises à jour du
                  contenu restent accessibles après le parcours.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Tarif                                                             */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-section pv-anchor" id="tarif">
          <div className="l-container">
            <div className="pv-section-head">
              <p className="pv-eyebrow">Le tarif</p>
              <h2>Un seul prix, une seule fois</h2>
              <p>
                Pas de palier, pas d&apos;abonnement, pas de contenu caché
                derrière une formule supérieure.{' '}
                {offer.earlyBird
                  ? `Le parcours complet coûte ${formatEuros(
                      offer.standardAmount,
                    )}, avec ${offer.remaining} ${
                      offer.remaining > 1 ? 'places' : 'place'
                    } early bird à ${formatEuros(
                      offer.earlyAmount,
                    )} pour la première promotion.`
                  : `Le parcours complet coûte ${formatEuros(
                      offer.standardAmount,
                    )}. Les places early bird sont toutes vendues : le tarif early bird est terminé.`}
              </p>
            </div>

            <PricePanel offer={offer} ariaLabel="Tarif du parcours">
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                {SAV_COURSE_COUNT} cours organisés sur 12 semaines
              </li>
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                12 ateliers pratiques et 12 livrables
              </li>
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                {SCENARIOS.length} diagnostics interactifs
              </li>
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                {EXAM_COUNT} examens blancs + {SAV_CASES.length} études de cas
              </li>
              <li>
                <CheckCircle2 className="pv-icon" aria-hidden="true" />
                Attestation de réussite (non officielle)
              </li>
            </PricePanel>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Liste d'attente                                                   */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-section pv-anchor" id="liste-attente">
          <div className="l-container">
            <div className="pv-waitlist">
              <div>
                <p className="pv-eyebrow">Rester informé</p>
                <h2>Pas encore prêt ? Reste informé</h2>
                <p className="pv-waitlist-lede">
                  Laisse ton email pour être prévenu des nouveaux contenus et
                  des prochaines sessions du parcours. Rien à payer, aucune
                  obligation.
                </p>
                <ul className="pv-waitlist-points">
                  <li>
                    <CheckCircle2 className="pv-icon" aria-hidden="true" />
                    Être informé en premier des nouveautés du parcours
                  </li>
                  <li>
                    <CheckCircle2 className="pv-icon" aria-hidden="true" />
                    Un seul email utile, pas de newsletter quotidienne
                  </li>
                  <li>
                    <CheckCircle2 className="pv-icon" aria-hidden="true" />
                    Désinscription en un clic
                  </li>
                </ul>
              </div>
              <WaitlistForm />
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* FAQ                                                               */}
        {/* ---------------------------------------------------------------- */}
        <section className="pv-section pv-anchor" id="faq">
          <div className="l-container">
            <div className="pv-section-head">
              <p className="pv-eyebrow">Questions fréquentes</p>
              <h2>Ce qu&apos;il faut savoir avant de t&apos;inscrire</h2>
            </div>

            <div className="pv-faq">
              <details>
                <summary>
                  <span>Le parcours garantit-il un emploi ?</span>
                </summary>
                <p>
                  Non. Le parcours prépare à diagnostiquer et à intervenir, mais
                  ne promet ni emploi ni client. Aucun organisme sérieux ne peut
                  garantir un recrutement.
                </p>
              </details>
              <details>
                <summary>
                  <span>L&apos;attestation est-elle un diplôme ?</span>
                </summary>
                <p>
                  Non. C&apos;est une attestation de réussite au parcours,
                  délivrée par Hardware PC Learn. Elle n&apos;a aucune valeur
                  officielle et ne remplace pas un diplôme reconnu par
                  l&apos;État.
                </p>
              </details>
              <details>
                <summary>
                  <span>Combien de temps faut-il prévoir ?</span>
                </summary>
                <p>
                  Environ 4 heures par semaine pendant 12 semaines, soit une
                  cinquantaine d&apos;heures au total. Tu peux avancer plus vite
                  ou plus lentement : le contenu reste accessible.
                </p>
              </details>
              <details>
                <summary>
                  <span>Faut-il du matériel pour pratiquer ?</span>
                </summary>
                <p>
                  Un PC, même ancien, suffit pour la majorité des ateliers. Pour
                  les gestes de montage, une machine réelle ou un montage à
                  blanc hors boîtier est recommandé, mais aucune machine
                  spécifique n&apos;est imposée.
                </p>
              </details>
              <details>
                <summary>
                  <span>Je suis mineur, puis-je m&apos;inscrire ?</span>
                </summary>
                <p>
                  Oui, avec l&apos;accord d&apos;un adulte responsable. Le
                  paiement est effectué par cet adulte, titulaire de la carte
                  bancaire.
                </p>
              </details>
              <details>
                <summary>
                  <span>Comment se passe le paiement ?</span>
                </summary>
                <p>
                  Tu cliques sur « Réserver ma place », tu crées ton compte ou
                  tu te connectes, puis tu paies par carte sur la page sécurisée
                  Stripe. Le paiement est unique : aucun abonnement, aucune
                  reconduction. Ton accès s&apos;active immédiatement.
                </p>
              </details>
              <details>
                <summary>
                  <span>
                    Que se passe-t-il une fois les 10 places vendues ?
                  </span>
                </summary>
                <p>
                  Le tarif early bird s&apos;arrête automatiquement et le
                  parcours passe au prix normal, {formatEuros(offer.standardAmount)}.
                  La page affiche toujours le prix réel : ce que tu vois est ce
                  que tu paies.
                </p>
              </details>
              <details>
                <summary>
                  <span>Puis-je demander un remboursement ?</span>
                </summary>
                <p>
                  Oui. Conformément à la loi, tu as 14 jours après l&apos;achat
                  pour te rétracter et être remboursé. Les détails et la marche
                  à suivre sont sur la page{' '}
                  <Link href="/remboursement">remboursement</Link>.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="pv-footer">
        <div className="l-container pv-footer-inner">
          <span>
            © {new Date().getFullYear()} Hardware PC Learn — Contenu éducatif,
            sans affiliation constructeur.
          </span>
          <nav aria-label="Liens légaux">
            <Link href="/">Accueil</Link>
            <Link href="/offres">Offres</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité</Link>
            <Link href="/remboursement">Remboursement</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}