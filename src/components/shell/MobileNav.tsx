'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Compass, BookOpen, Brain, Stethoscope, BookMarked } from 'lucide-react';
import { cn } from '@/lib/utils';

const ITEMS = [
  { href: '/dashboard',               label: 'Accueil',  icon: LayoutDashboard },
  { href: '/parcours/technicien-sav', label: 'Parcours', icon: Compass },
  { href: '/cours',                   label: 'Cours',    icon: BookOpen },
  { href: '/quiz',                    label: 'Quiz',     icon: Brain },
  { href: '/diagnostic',              label: 'Diagnostic', icon: Stethoscope },
  { href: '/glossaire',               label: 'Glossaire', icon: BookMarked },
];

export function MobileNav() {
  const path = usePathname();
  const isActive = (href: string) => {
    if (href === '/dashboard') return path === '/dashboard';
    if (href === '/parcours/technicien-sav') return path.startsWith('/parcours');
    return path.startsWith(href);
  };
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur border-t border-border">
      <ul className="flex overflow-x-auto scrollbar-none">
        {ITEMS.map(item => {
          const active = isActive(item.href);
          return (
            <li key={item.href} className="shrink-0 flex-1">
              <Link
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 py-2.5 px-3 min-w-[64px] text-xs font-medium transition-colors',
                  active ? 'text-accent' : 'text-muted'
                )}
                aria-current={active ? 'page' : undefined}
              >
                <item.icon className="w-5 h-5" />
                <span className="leading-none whitespace-nowrap">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}