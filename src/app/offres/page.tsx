/* eslint-disable react/no-unescaped-entities */
'use client';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

import {























  BookOpen,
  Compass,
  Zap,
  GraduationCap,
  Wrench,
  Cpu,
  Database,
  Activity,
  RotateCcw,
  Sparkles,
  LineChart,
  Hammer,
  Mic,
  CheckCircle2,
  ArrowRight,
  Award,
  Target,
  TrendingUp,
  Trophy,
  GraduationCap as GraduationCapIcon,
  Wrench as WrenchIcon,
  Briefcase as BriefcaseIcon,
  User as UserIcon,
} from 'lucide-react';


// ---------------------------------------------------------------------------
// Page des offres HardwarePC — `/offres`
//
// Point d'entrée commercial public (non authentifié). Une seule offre :
// le parcours « Technicien SAV en 12 semaines », en pré-vente early bird.
// La réservation se fait via la liste d'attente de la page du parcours ;
// le paiement Stripe ne sera branché qu'à l'ouverture des places.
// ---------------------------------------------------------------------------


// --- Sections de la page -----------------------------------------------------

const DOMAINS = [
  {
    icon: BookOpen,
    title: 'Cours',
    body: "Des cours clairs et progressifs sur chaque composant, du CPU à l'alimentation, pour comprendre ce qui se passe à l'intérieur de ta machine.",
    href: '/cours',
  },
  {
    icon: Compass,
    title: 'Parcours',
    body: 'Des parcours structurés qui t\'emmènent de débutant à autonome, sans avoir à chercher ce que tu dois apprendre ensuite.',
    href: '/parcours',
  },
  {
    icon: Zap,
    title: 'Quiz',
    body: 'Des quiz courts et ciblés pour valider chaque notion et ancrer durablement tes connaissances.',
    href: '/quiz',
  },
  {
    icon: GraduationCap,
    title: 'Examens',
    body: 'Des examens blancs pour te tester en conditions réelles et identifier tes points à renforcer.',
    href: '/examens',
  },
  {
    icon: Mic,
    title: 'Entretiens',
    body: 'Des simulations d\'entretiens techniques pour préparer un poste, un stage ou une certification.',
    href: '/entretiens',
  },
  {
    icon: Wrench,
    title: 'Diagnostic PC',
    body: 'Apprends à diagnostiquer des pannes réelles : instabilités, surchauffes, écrans noirs, codes erreur, etc.',
    href: '/diagnostic',
  },
  {
    icon: Hammer,
    title: 'Constructeur PC',
    body: 'Configure ton PC idéal avec un outil qui vérifie la compatibilité, la puissance et les performances.',
    href: '/constructeur',
  },
  {
    icon: Database,
    title: 'Base de connaissances',
    body: 'Un référentiel dense et structuré sur le hardware pour revenir à tout moment sur une notion clé.',
    href: '/base-connaissances',
  },
  {
    icon: LineChart,
    title: 'Benchmarks',
    body: 'Comprends et interprète les benchmarks pour comparer les composants et choisir en connaissance de cause.',
    href: '/benchmarks',
  },
  {
    icon: Activity,
    title: 'Monitoring',
    body: 'Apprends à lire les courbes de température, d\'usage et de performances pour garder un PC sain.',
    href: '/monitoring',
  },
  {
    icon: RotateCcw,
    title: 'Révisions',
    body: 'Un système de révision intelligent qui te remet sous les yeux ce que tu as tendance à oublier.',
    href: '/revisions',
  },
  {
    icon: Sparkles,
    title: 'Tuteur IA',
    body: 'Un assistant pédagogique pour expliquer une notion, répondre à tes questions ou t\'aider à progresser.',
    href: '/tuteur',
  },
];

const JOURNEY = [
  { icon: Sparkles, label: 'Comprendre le métier' },
  { icon: BookOpen, label: 'Maîtriser le matériel' },
  { icon: Hammer, label: 'Monter et entretenir' },
  { icon: Wrench, label: 'Diagnostiquer' },
  { icon: Activity, label: 'Intervenir et tester' },
  { icon: Mic, label: 'Accueillir le client' },
  { icon: Award, label: 'Restituer et facturer' },
];

const PRACTICE = [
  {
    icon: Zap,
    title: 'Quiz interactifs',
    body: 'Vérifie tes acquis bloc par bloc, avec correction immédiate.',
  },
  {
    icon: GraduationCap,
    title: 'Examens blancs',
    body: 'Conditions réelles, score global, retour sur les erreurs.',
  },
  {
    icon: Wrench,
    title: 'Diagnostics guidés',
    body: 'Apprends la méthode pro face à un PC qui ne démarre plus.',
  },
  {
    icon: Cpu,
    title: 'Simulations techniques',
    body: 'Choisis des composants, compare des configs, anticipe les conflits.',
  },
  {
    icon: Hammer,
    title: 'Constructeur PC',
    body: 'Un atelier complet pour assembler ta première config en sécurité.',
  },
  {
    icon: Target,
    title: 'Mode technicien & mode client',
    body: 'Deux angles inclus dans le parcours : la technique pure et la relation client, comme en SAV.',
  },
];

const PROFILES = [
  {
    icon: UserIcon,
    title: 'Débutant motivé',
    body: 'Tu pars de zéro et veux apprendre un métier concret, sans repartir de longues études.',
  },
  {
    icon: GraduationCapIcon,
    title: 'Étudiant',
    body: 'Tu cherches une compétence utile à côté de tes cours, pour un stage, un job ou tes premiers dépannages.',
  },
  {
    icon: BriefcaseIcon,
    title: 'En reconversion',
    body: 'Tu veux te former au dépannage PC à ton rythme, avec une méthode claire et de la pratique.',
  },
  {
    icon: WrenchIcon,
    title: 'Passionné de hardware',
    body: 'Tu bricoles déjà et tu veux structurer tes connaissances pour passer au niveau professionnel.',
  },
];

const REASONS = [
  {
    icon: Compass,
    title: 'Apprentissage progressif',
    body: 'Tu avances étape par étape, avec un ordre pensé pour ne rien rater.',
  },
  {
    icon: Hammer,
    title: 'La pratique avant tout',
    body: 'Quiz, diagnostics, simulations et constructeur PC : tu apprends en faisant.',
  },
  {
    icon: TrendingUp,
    title: 'Suivi de progression',
    body: 'Tu vois ce que tu as terminé, ce qui reste à revoir et où tu en es.',
  },
  {
    icon: Zap,
    title: 'Quiz & examens',
    body: 'Valide chaque notion, puis teste-toi en conditions réelles.',
  },
  {
    icon: Wrench,
    title: 'Outils interactifs',
    body: 'Constructeur PC, diagnostic, monitoring, benchmarks : tout est intégré.',
  },
  {
    icon: Award,
    title: 'Métier de technicien',
    body: 'Des contenus orientés terrain, pas seulement théorie.',
  },
  {
    icon: Sparkles,
    title: 'Tuteur IA',
    body: 'Un assistant pédagogique pour t\'expliquer ce que tu n\'as pas compris.',
  },
  {
    icon: Database,
    title: 'Une seule plateforme',
    body: 'Cours, outils, révisions et suivi : tout est centralisé au même endroit.',
  },
];

const FAQS = [
  {
    q: 'À qui s\'adresse le parcours ?',
    a: "Aux débutants motivés, étudiants et personnes en reconversion qui veulent apprendre le dépannage PC sérieusement. Aucune base technique n'est exigée : on part des composants et on monte progressivement jusqu'aux cas SAV.",
  },
  {
    q: 'Combien de temps faut-il y consacrer ?',
    a: "Le parcours est prévu sur 12 semaines, à raison d'environ 4 heures par semaine. Tu peux avancer plus vite ou prendre plus de temps : l'accès au parcours reste permanent.",
  },
  {
    q: 'Que contient exactement le parcours ?',
    a: "12 modules qui réorganisent les 39 cours de la plateforme autour du métier : matériel, montage, diagnostic, intervention, relation client. Quiz, examens blancs, diagnostics guidés et 3 études de cas SAV complètent la formation.",
  },
  {
    q: 'Puis-je commencer gratuitement ?',
    a: "Oui : 8 leçons offertes, le glossaire complet et un diagnostic gratuit, sans carte bancaire. Tu peux tester la méthode avant de réserver ta place.",
  },
  {
    q: "Qu'est-ce que l'early bird ?",
    a: "Les 10 premières inscriptions paient 49 € au lieu de 99 €. C'est un paiement unique, pas un abonnement. Une fois les 10 places prises, le prix passe à 99 €.",
  },
  {
    q: 'Y a-t-il un abonnement ?',
    a: "Non. Un seul paiement pour le parcours complet, sans reconduction. Tu gardes l'accès au parcours et à ses mises à jour.",
  },
  {
    q: 'Recevrai-je une certification ?',
    a: "Tu reçois une attestation de réussite HardwarePC après validation des modules. Ce n'est ni un diplôme reconnu par l'État, ni une certification professionnelle officielle.",
  },
  {
    q: 'Et si je ne suis pas encore décidé ?',
    a: "Rejoins la liste d'attente : tu seras prévenu à l'ouverture des places, sans engagement. Tu peux aussi commencer gratuitement dès maintenant.",
  },
];

// --- Composant --------------------------------------------------------------

export default function VentePage() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <main className="px-6 sm:px-10 py-10 lg:py-16 max-w-7xl w-full mx-auto space-y-24 lg:space-y-32">
        {/* ============================================================
            1. HERO
            ============================================================ */}
        <section className="text-center pt-6 lg:pt-12">
          <span className="badge-accent">HardwarePC · Parcours Technicien SAV</span>
          <h1 className="mt-6 font-display font-semibold text-[clamp(2.5rem,6vw,5rem)] leading-[1.02] tracking-[-0.02em] text-text max-w-[18ch] mx-auto">
            Devenir technicien SAV en 12 semaines.
          </h1>
          <p className="mt-6 text-muted text-[17px] sm:text-[18px] max-w-[58ch] mx-auto leading-relaxed">
            Un seul parcours, guidé de la panne à la restitution client :
            matériel, montage, diagnostic, intervention et relation client.
            Sans abonnement, avec 8 leçons offertes pour commencer.
          </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/parcours-technicien-sav" className="btn-primary">
                Réserver ma place — 49 €
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/auth" className="btn-outline">
                Commencer gratuitement
              </Link>
            </div>
          <p className="mt-4 text-xs text-muted">
            Early bird : 49 € au lieu de 99 € pour les 10 premières places.
            Aucune carte bancaire requise pour les leçons offertes.
          </p>
        </section>

        {/* ============================================================
            2. APPRENDS BIEN PLUS QUE LE HARDWARE
            ============================================================ */}
        <section aria-labelledby="domain-title">
          <SectionHeader
            eyebrow="Tout ce dont tu as besoin"
            title="Apprends bien plus que le hardware."
            id="domain-title"
            description="Une seule plateforme pour apprendre, pratiquer, diagnostiquer et suivre ta progression."
          />
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DOMAINS.map(({ icon: Icon, title, body, href }) => (
              <Link
                key={title}
                href={href}
                className="card card-hover p-5 flex flex-col gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl grid place-items-center bg-bg-elev border border-border text-accent">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-text">
                  {title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">{body}</p>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm text-accent opacity-80 group-hover:opacity-100">
                  Découvrir <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================
            3. UN PARCOURS POUR DEVENIR TECHNICIEN
            ============================================================ */}
        <section aria-labelledby="journey-title">
          <SectionHeader
            eyebrow="Progression claire"
            title="Un parcours pour devenir technicien."
            id="journey-title"
            description="Tu n'es pas lâché seul face au hardware. La plateforme te guide, étape par étape."
          />

          <ol className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {JOURNEY.map((step, i) => (
              <li
                key={step.label}
                className="card p-4 flex flex-col items-start gap-3 relative"
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="text-xs uppercase tracking-[0.12em] text-muted">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="hair-rule flex-1" />
                </div>
                <div className="w-9 h-9 rounded-lg grid place-items-center bg-accent/10 border border-accent/30 text-accent">
                  <step.icon className="w-4.5 h-4.5" />
                </div>
                <p className="font-medium text-text text-sm leading-snug">
                  {step.label}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center text-muted text-sm">
            Tu suis ta progression à chaque étape — cours terminés, quiz
            validés, examens passés, défis relevés.
          </p>
        </section>

        {/* ============================================================
            4. APPRENDS EN PRATIQUANT
            ============================================================ */}
        <section aria-labelledby="practice-title">
          <SectionHeader
            eyebrow="Pas seulement des vidéos"
            title="Apprends en pratiquant."
            id="practice-title"
            description="HardwarePC n'est pas une simple bibliothèque de cours : tu apprends en faisant."
          />
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRACTICE.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-5 space-y-2">
                <div className="w-10 h-10 rounded-xl grid place-items-center bg-bg-elev border border-border text-accent">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-text">
                  {title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            5. TON TUTEUR IA
            ============================================================ */}
        <section aria-labelledby="tutor-title">
          <div className="card-highlight text-center lg:text-left lg:flex lg:items-center lg:gap-12">
            <div className="flex-1">
              <span className="badge border-accent/40 text-accent bg-transparent">
                Tuteur IA
              </span>
              <h2
                id="tutor-title"
                className="mt-4 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-text"
              >
                Ton Tuteur IA, toujours là pour t'expliquer.
              </h2>
              <p className="mt-3 text-text/80 max-w-[60ch] lg:max-w-[55ch] mx-auto lg:mx-0 leading-relaxed">
                Un assistant pédagogique qui t'aide à comprendre, à débloquer
                une erreur et à avancer à ton rythme.
              </p>
              <ul className="mt-6 grid sm:grid-cols-2 gap-2 text-left max-w-xl mx-auto lg:mx-0">
                {[
                  'Expliquer une notion',
                  'Répondre à tes questions',
                  "T'aider à comprendre une erreur",
                  "T'accompagner dans ton apprentissage",
                  'T’aider à progresser',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-text/90"
                  >
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-accent shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
                <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                  <Link href="/auth" className="btn-primary">
                    Commencer
                  </Link>
                  <Link href="/tuteur" className="btn-outline">
                    Découvrir le Tuteur IA
                  </Link>
                </div>
            </div>
            <div className="mt-8 lg:mt-0 flex-1 hidden lg:block">
              <div className="card p-5 text-left space-y-3 max-w-md mx-auto">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full grid place-items-center bg-accent/15 border border-accent/30 text-accent">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-sm text-muted">Tuteur IA</span>
                </div>
                <p className="text-text text-sm leading-relaxed">
                  « C'est normal que mon PC redémarre tout seul en jeu ? »
                </p>
                <p className="text-text/80 text-sm leading-relaxed">
                  Pas forcément, mais c'est un classique. Vérifions d'abord
                  trois choses : la température CPU en charge, la stabilité
                  de l'alimentation et les paramètres XMP/EXPO de la RAM.
                </p>
                <div className="hair-rule" />
                <p className="text-xs text-muted">
                  Inclus dans le parcours Technicien SAV.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            6. UNE PLATEFORME QUI TE SUIT
            ============================================================ */}
        <section aria-labelledby="follow-title">
          <SectionHeader
            eyebrow="Tu construis tes compétences"
            title="Une plateforme qui te suit."
            id="follow-title"
            description="Tu ne te contentes pas de regarder des cours. Tu construis progressivement tes compétences."
          />
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: TrendingUp, title: 'Progression' },
              { icon: RotateCcw, title: 'Révisions' },
              { icon: Activity, title: 'Historique' },
              { icon: Compass, title: 'Parcours personnalisé' },
            ].map(({ icon: Icon, title }) => (
              <div key={title} className="card p-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl grid place-items-center bg-accent/10 border border-accent/30 text-accent">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-text">{title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            7. POUR QUI ?
            ============================================================ */}
        <section aria-labelledby="audience-title">
          <SectionHeader
            eyebrow="Pour tous les niveaux"
            title="Pour qui ?"
            id="audience-title"
            description="Que tu partes de zéro ou que tu vises un poste de technicien, il y a un point d'entrée pour toi."
          />
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROFILES.map((p) => (
              <div key={p.title} className="card p-5 space-y-2">
                <div className="w-10 h-10 rounded-xl grid place-items-center bg-bg-elev border border-border text-accent">
                  <p.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-text">
                  {p.title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            7b. PRÉSENTATION DES MODULES
            ============================================================ */}
        <section aria-labelledby="preview-title">
          <SectionHeader
            eyebrow="Immersion"
            title="Découvre nos modules"
            id="preview-title"
            description="Une approche complète et interactive pour maîtriser chaque aspect du hardware."
          />
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: BookOpen, title: 'Cours', body: 'Des cours clairs sur chaque composant' },
              { icon: Trophy, title: 'Quiz & Examens', body: 'Teste tes connaissances en conditions réelles' },
              { icon: Wrench, title: 'Diagnostic PC', body: 'Apprends à identifier et résoudre les pannes' },
              { icon: Cpu, title: 'Constructeur PC', body: 'Configure et vérifie la compatibilité de ta build' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-5 space-y-3 bg-bg-elev/50">
                <div className="w-10 h-10 rounded-xl grid place-items-center bg-bg-elev border border-border text-cyan-400">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-text">
                  {title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            8. L'OFFRE — un seul parcours, early bird
            ============================================================ */}
        <section aria-labelledby="pricing-title">
          <SectionHeader
            eyebrow="L'offre"
            title="Un seul parcours. Un seul prix."
            id="pricing-title"
            description="Pas d'abonnement, pas de formules à comparer. Tu réserves le parcours complet et tu le gardes."
          />
          <div className="mt-10 max-w-3xl mx-auto">
            <div className="card p-8 border-accent/50 bg-accent/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <span className="badge bg-amber-500 text-black font-bold">
                  Early bird · 10 places
                </span>
              </div>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 space-y-4">
                  <h3 className="font-display text-2xl font-bold text-text">
                    Parcours Technicien SAV
                  </h3>
                  <p className="text-muted leading-relaxed">
                    12 semaines pour apprendre le dépannage PC comme en atelier :
                    comprendre, diagnostiquer, intervenir et expliquer au client.
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-2 text-sm text-text/90">
                    {[
                      '12 modules sur 12 semaines (~4 h/semaine)',
                      'Les 39 cours réorganisés autour du métier',
                      'Quiz, examens blancs et diagnostics guidés',
                      '3 études de cas SAV concrètes',
                      'Mode technicien et mode client',
                      'Attestation de réussite (non officielle)',
                      'Accès permanent, sans abonnement',
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 text-accent shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col items-center gap-3 min-w-[220px]">
                  <span className="text-sm text-muted line-through">99 €</span>
                  <span className="font-display text-4xl font-bold text-text">49 €</span>
                  <span className="text-xs text-muted uppercase tracking-wider">
                    Paiement unique
                  </span>
                  <Link href="/parcours-technicien-sav" className="btn-primary w-full text-center">
                    Réserver ma place
                  </Link>
                  <p className="text-xs text-muted text-center leading-relaxed">
                    Puis 99 € après les 10 premières places.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 text-center">
            <p className="text-muted text-sm max-w-[55ch] mx-auto leading-relaxed">
              Pas encore sûr ? Commence par les 8 leçons offertes, le glossaire
              complet et un diagnostic gratuit — sans carte bancaire.
            </p>
            <div className="mt-4">
              <Link href="/auth" className="btn-outline">
                Commencer gratuitement
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            9. POURQUOI HARDWARE PC LEARN ?
            ============================================================ */}
        <section aria-labelledby="why-title">
          <SectionHeader
            eyebrow="Ce qui fait la différence"
            title="Pourquoi Hardware PC Learn ?"
            id="why-title"
            description="Une plateforme pensée pour celles et ceux qui veulent vraiment comprendre — et pas seulement regarder."
          />
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REASONS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-5 space-y-2">
                <div className="w-10 h-10 rounded-xl grid place-items-center bg-bg-elev border border-border text-accent">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-text">
                  {title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            10. FAQ
            ============================================================ */}
        <section aria-labelledby="faq-title">
          <SectionHeader
            eyebrow="Questions fréquentes"
            title="On répond à tes questions."
            id="faq-title"
          />
          <div className="mt-10 grid sm:grid-cols-2 gap-4">
            {FAQS.map((f) => (
              <div
                key={f.q}
                className="card p-5 space-y-2"
              >
                <h3 className="font-medium text-text">{f.q}</h3>
                <p className="text-muted text-sm leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            11. CTA FINAL
            ============================================================ */}
        <section className="card-highlight text-center py-12 lg:py-16">
          <span className="badge border-border text-muted bg-transparent">
            Early bird · 10 places
          </span>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.02em] text-text max-w-[24ch] mx-auto">
            Prêt à devenir technicien SAV ?
          </h2>
          <p className="mt-3 text-text/80 max-w-[55ch] mx-auto leading-relaxed">
            Réserve ta place à 49 €, ou commence par les 8 leçons offertes pour
            voir si le parcours te convient.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/parcours-technicien-sav" className="btn-primary">
              Réserver ma place — 49 €
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/auth" className="btn-outline">
              Commencer gratuitement
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

// --- Sous-composants ----------------------------------------------------------

function SectionHeader({
  eyebrow,
  title,
  description,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
}) {
  return (
    <header className="text-center max-w-[60ch] mx-auto">
      <span className="badge-accent">{eyebrow}</span>
      <h2
        id={id}
        className="mt-4 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-text"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-muted text-[15px] sm:text-[16px] leading-relaxed">
          {description}
        </p>
      )}
    </header>
  );
}
