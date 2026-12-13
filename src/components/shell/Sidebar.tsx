'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { isAdminUser } from '@/lib/admin';
import {
  LayoutDashboard, BookOpen, Compass, Brain, FileCheck2, MessageSquareQuote,
  Stethoscope, PcCase, Library, BarChart3, TrendingUp, User, Settings, Wrench,
  Sparkles, Hammer, ShieldCheck, Bot, Star, Tag, GraduationCap,
} from 'lucide-react';
import { useSession } from './SessionProvider';

const SECTIONS = [
  {
    label: null,
    items: [
      { href: '/dashboard',               label: 'Tableau de bord', icon: LayoutDashboard },
      { href: '/parcours/technicien-sav', label: 'Mon parcours',    icon: Compass },
    ],
  },
  {
    label: 'Apprendre',
    items: [
      { href: '/cours',       label: 'Cours',      icon: BookOpen },
      { href: '/quiz',        label: 'Quiz',       icon: Brain },
      { href: '/examens',     label: 'Examens',    icon: FileCheck2 },
      { href: '/entretiens',  label: 'Entretiens', icon: MessageSquareQuote },
    ],
  },
  {
    label: "S'entraîner",
    items: [
      { href: '/diagnostic',       label: 'Diagnostic',      icon: Stethoscope },
      { href: '/constructeur',     label: 'Constructeur PC', icon: PcCase },
      { href: '/revisions',        label: 'Révisions',       icon: Wrench },
      { href: '/tuteur',           label: 'Tuteur IA',       icon: Bot },
      { href: '/mode-technicien',  label: 'Mode technicien', icon: Hammer },
      { href: '/mode-client',      label: 'Mode client',     icon: ShieldCheck },
    ],
  },
  {
    label: 'Ressources',
    items: [
      { href: '/progression',        label: 'Progression',          icon: TrendingUp },
      { href: '/glossaire',          label: 'Glossaire',            icon: Library },
      { href: '/base-connaissances', label: 'Base de connaissances', icon: Sparkles },
      { href: '/benchmarks',         label: 'Benchmarks',           icon: BarChart3 },
      { href: '/avis',               label: 'Avis',                 icon: Star },
    ],
  },
];

const ACCOUNT_ITEMS = [
  { href: '/offres',     label: 'Mon accès',   icon: Tag },
  { href: '/profil',     label: 'Profil',      icon: User },
  { href: '/parametres', label: 'Paramètres',  icon: Settings },
];

export function Sidebar() {
  const path = usePathname();
  const { userId } = useSession();

  const isActive = (href: string) => {
    if (href === '/dashboard') return path === '/dashboard';
    if (href === '/parcours/technicien-sav') return path.startsWith('/parcours');
    return path.startsWith(href);
  };

  const renderItem = (item: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) => {
    const active = isActive(item.href);
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 relative',
            active
              ? 'text-accent bg-accent/10'
              : 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg-soft)]'
          )}
          style={active ? { boxShadow: 'inset 2px 0 0 var(--color-accent)' } : undefined}
          aria-current={active ? 'page' : undefined}
        >
          <item.icon className={cn(
            'w-4 h-4 flex-shrink-0',
            active ? 'text-accent' : 'text-[var(--color-faint)]'
          )} />
          <span className="truncate">{item.label}</span>
        </Link>
      </li>
    );
  };

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-surface border-r border-border">

      {/* Brand */}
      <Link
        href="/dashboard"
        className="h-[68px] px-5 flex items-center gap-3 flex-shrink-0 border-b border-border-soft"
      >
        <div className="w-9 h-9 rounded-xl flex-shrink-0 grid place-items-center bg-gradient-to-br from-accent to-accent-soft">
          <PcCase className="w-[17px] h-[17px] text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-display font-semibold tracking-tight text-[15px] text-text leading-tight">HardwarePC</div>
          <div className="text-xs font-medium text-faint leading-tight mt-0.5">
            Technicien SAV · 12 semaines
          </div>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-none flex flex-col gap-5">
        {SECTIONS.map((section, si) => (
          <div key={si}>
            {section.label && (
              <div className="px-3 mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-faint">
                {section.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {section.items.map(renderItem)}
            </ul>
          </div>
        ))}

        {/* Account */}
        <div>
          <div className="mx-1 mb-3 h-px bg-border-soft" />
          <ul className="space-y-0.5">
            {ACCOUNT_ITEMS.map(renderItem)}
            {isAdminUser(userId) && renderItem({ href: '/admin', label: 'Admin', icon: Settings })}
          </ul>
        </div>
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 flex items-center gap-2 border-t border-border-soft">
        <GraduationCap className="w-4 h-4 text-accent" />
        <span className="text-xs font-medium text-faint">
          Parcours certifiant · 12 semaines
        </span>
      </div>
    </aside>
  );
}