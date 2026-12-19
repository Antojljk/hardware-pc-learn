'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown, GraduationCap, Lock, PcCase } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isAdminUser } from '@/lib/admin';
import { useSession } from './SessionProvider';
import {
  ACCOUNT_SECTION,
  ADMIN_ITEM,
  LOCKED_HREFS,
  NAV_SECTIONS,
  isNavItemActive,
  type NavIcon,
  type NavItem,
  type NavSection,
  type ResumeInfo,
} from './navigation';

const STORAGE_KEY = 'hwl:sidebar:sections';

export function Sidebar({ resume }: { resume?: ResumeInfo | null }) {
  const path = usePathname();
  const { userId, hasFullAccess } = useSession();

  const accountItems: NavItem[] = [
    ...ACCOUNT_SECTION.items,
    ...(isAdminUser(userId) ? [ADMIN_ITEM] : []),
  ];

  const allSections: NavSection[] = [
    ...NAV_SECTIONS,
    { ...ACCOUNT_SECTION, items: accountItems },
  ];

  const activeSectionId =
    allSections.find((section) =>
      section.items.some((item) => isNavItemActive(path, item.href)),
    )?.id ?? NAV_SECTIONS[0].id;

  // Seule la section de la page courante est ouverte au premier rendu,
  // pour garder la sidebar lisible malgré les 20 liens.
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const section of allSections) {
      initial[section.id] = section.id === activeSectionId;
    }
    return initial;
  });

  // Restaure les sections dépliées par l'utilisateur.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Record<string, boolean>;
      setOpenSections((prev) => ({ ...prev, ...saved }));
    } catch {
      /* stockage indisponible : on garde les valeurs par défaut */
    }
  }, []);

  // La navigation ouvre toujours la section qui contient la page active.
  useEffect(() => {
    setOpenSections((prev) =>
      prev[activeSectionId] ? prev : { ...prev, [activeSectionId]: true },
    );
  }, [activeSectionId]);

  function toggleSection(id: string) {
    setOpenSections((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* stockage indisponible : l'état reste en mémoire */
      }
      return next;
    });
  }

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
          <div className="font-display font-semibold tracking-tight text-[15px] text-text leading-tight">
            HardwarePC
          </div>
          <div className="text-xs font-medium text-faint leading-tight mt-0.5">
            Technicien SAV · 12 semaines
          </div>
        </div>
      </Link>

      {/* Reprendre le parcours */}
      {resume && (
        <div className="px-3 pt-3 flex-shrink-0">
          <Link
            href={`/cours/${resume.slug}`}
            className="group block rounded-xl border border-border bg-bg-soft/70 p-3 transition-colors hover:border-accent/40 hover:bg-bg-soft"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                Reprendre
              </span>
              <span className="text-[10px] tabular-nums text-faint">
                {resume.done}/{resume.total}
              </span>
            </div>
            <div className="mt-1 line-clamp-2 text-[13px] font-medium leading-snug text-text transition-colors group-hover:text-accent">
              {resume.title}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-500"
                  style={{ width: `${resume.percent}%` }}
                />
              </div>
              <span className="text-[10px] font-medium tabular-nums text-faint">
                {resume.percent} %
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-faint">
              <span>Semaine {resume.week}</span>
              <span className="inline-flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                Ouvrir <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 scrollbar-none flex flex-col gap-1.5">
        {NAV_SECTIONS.map((section) => (
          <NavGroup
            key={section.id}
            section={section}
            path={path}
            locked={!hasFullAccess}
            open={Boolean(openSections[section.id])}
            onToggle={() => toggleSection(section.id)}
          />
        ))}

        <div className="mx-2 my-1.5 h-px bg-border-soft" />

        <NavGroup
          section={{ ...ACCOUNT_SECTION, items: accountItems }}
          path={path}
          locked={!hasFullAccess}
          open={Boolean(openSections[ACCOUNT_SECTION.id])}
          onToggle={() => toggleSection(ACCOUNT_SECTION.id)}
        />
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 flex items-center gap-2 border-t border-border-soft">
        <GraduationCap className="w-4 h-4 text-accent" />
        <span className="text-xs font-medium text-faint">
          Formation technicien SAV · 12 semaines
        </span>
      </div>
    </aside>
  );
}

function NavGroup({
  section,
  path,
  locked,
  open,
  onToggle,
}: {
  section: NavSection;
  path: string;
  /** L'élève n'a pas encore acheté : les onglets réservés portent un cadenas. */
  locked: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const hasActive = section.items.some((item) => isNavItemActive(path, item.href));
  const SectionIcon: NavIcon = section.icon;

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`nav-${section.id}`}
        className="group w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-bg-soft"
      >
        <SectionIcon
          className={cn('h-3.5 w-3.5 shrink-0', hasActive ? 'text-accent' : 'text-faint')}
        />
        <span
          className={cn(
            'flex-1 truncate text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors',
            hasActive ? 'text-text-soft' : 'text-faint group-hover:text-muted',
          )}
        >
          {section.label}
        </span>
        <span className="text-[10px] tabular-nums text-faint/80">{section.items.length}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-faint transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      <div
        id={`nav-${section.id}`}
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-smooth',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <ul className="ml-[23px] mt-1 space-y-0.5 border-l border-border-soft pl-2.5 pb-1">
            {section.items.map((item) => {
              const active = isNavItemActive(path, item.href);
              const itemLocked = locked && LOCKED_HREFS.has(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative flex items-center gap-2.5 rounded-lg py-[7px] pl-3 pr-2 text-[13px] font-medium transition-colors duration-150',
                      active
                        ? 'bg-accent/10 text-accent'
                        : 'text-muted hover:bg-bg-soft hover:text-text',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'absolute -left-[11px] top-1/2 h-4 w-[2.5px] -translate-y-1/2 rounded-full bg-accent transition-opacity',
                        active ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <item.icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        active ? 'text-accent' : 'text-faint',
                      )}
                    />
                    <span className="truncate flex-1">{item.label}</span>
                    {itemLocked && (
                      <Lock
                        className="h-3 w-3 shrink-0 text-faint"
                        aria-label="Réservé au parcours payant"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}