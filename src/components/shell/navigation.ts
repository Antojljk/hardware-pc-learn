// =============================================================================
// Configuration de navigation
// =============================================================================
// Source unique pour la sidebar desktop et le menu mobile : libellés, icônes
// et règle d'état actif. Évite que les deux menus divergent avec le temps.
// =============================================================================

import type { ComponentType } from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  Compass,
  FileCheck2,
  FlaskConical,
  GraduationCap,
  Hammer,
  Home,
  LayoutDashboard,
  Library,
  MessageSquareQuote,
  PcCase,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Tag,
  TrendingUp,
  User,
  Wrench,
} from 'lucide-react';

export type NavIcon = ComponentType<{ className?: string }>;

export type NavItem = {
  href: string;
  label: string;
  /** Libellé court pour la barre mobile. */
  shortLabel?: string;
  icon: NavIcon;
};

export type NavSection = {
  id: string;
  label: string;
  icon: NavIcon;
  items: NavItem[];
};

export type ResumeInfo = {
  slug: string;
  title: string;
  week: number;
  done: number;
  total: number;
  percent: number;
};

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'espace',
    label: 'Mon espace',
    icon: Home,
    items: [
      { href: '/dashboard', label: 'Tableau de bord', shortLabel: 'Accueil', icon: LayoutDashboard },
      { href: '/parcours/technicien-sav', label: 'Mon parcours', shortLabel: 'Parcours', icon: Compass },
    ],
  },
  {
    id: 'formation',
    label: 'Formation',
    icon: GraduationCap,
    items: [
      { href: '/cours', label: 'Cours', icon: BookOpen },
      { href: '/quiz', label: 'Quiz', icon: Brain },
      { href: '/examens', label: 'Examens', icon: FileCheck2 },
      { href: '/entretiens', label: 'Entretiens', icon: MessageSquareQuote },
    ],
  },
  {
    id: 'ateliers',
    label: 'Ateliers',
    icon: FlaskConical,
    items: [
      { href: '/diagnostic', label: 'Diagnostic', icon: Stethoscope },
      { href: '/constructeur', label: 'Constructeur PC', icon: PcCase },
      { href: '/revisions', label: 'Révisions', icon: Wrench },
      { href: '/tuteur', label: 'Tuteur IA', icon: Bot },
      { href: '/mode-technicien', label: 'Mode technicien', icon: Hammer },
      { href: '/mode-client', label: 'Mode client', icon: ShieldCheck },
    ],
  },
  {
    id: 'ressources',
    label: 'Ressources',
    icon: Library,
    items: [
      { href: '/progression', label: 'Progression', icon: TrendingUp },
      { href: '/glossaire', label: 'Glossaire', icon: Library },
      { href: '/base-connaissances', label: 'Base de connaissances', icon: Sparkles },
      { href: '/benchmarks', label: 'Benchmarks', icon: BarChart3 },
      { href: '/avis', label: 'Avis', icon: Star },
    ],
  },
];

export const ACCOUNT_SECTION: NavSection = {
  id: 'compte',
  label: 'Compte',
  icon: User,
  items: [
    { href: '/parcours-technicien-sav', label: 'Tarif & accès', icon: Tag },
    { href: '/profil', label: 'Profil', icon: User },
    { href: '/parametres', label: 'Paramètres', icon: Settings },
  ],
};

export const ADMIN_ITEM: NavItem = { href: '/admin', label: 'Admin', icon: Settings };

/**
 * Onglets réservés aux acheteurs du parcours. Tant que l'élève n'a pas payé,
 * il n'a accès qu'aux cours de base (8 leçons offertes) ; tout le reste est
 * verrouillé côté serveur par `src/app/(app)/(locked)/layout.tsx` et signalé
 * ici par un cadenas dans les deux menus.
 */
export const LOCKED_HREFS: ReadonlySet<string> = new Set([
  '/quiz',
  '/examens',
  '/entretiens',
  '/diagnostic',
  '/constructeur',
  '/revisions',
  '/tuteur',
  '/mode-technicien',
  '/mode-client',
  '/progression',
  '/glossaire',
  '/base-connaissances',
  '/benchmarks',
  '/avis',
  '/parcours/technicien-sav',
]);

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/dashboard') return pathname === '/dashboard';
  if (href === '/parcours/technicien-sav') {
    // `/parcours/...` uniquement : la page d'achat `/parcours-technicien-sav`
    // ne doit pas allumer cet onglet.
    return pathname === '/parcours' || pathname.startsWith('/parcours/');
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}