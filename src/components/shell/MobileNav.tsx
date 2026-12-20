'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Lock, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isAdminUser } from '@/lib/admin';
import { useSession } from './SessionProvider';
import {
  ACCOUNT_SECTION,
  ADMIN_ITEM,
  LOCKED_HREFS,
  NAV_SECTIONS,
  isNavItemActive,
  type NavItem,
  type ResumeInfo,
} from './navigation';

/** Onglets visibles directement dans la barre du bas. */
const PRIMARY_HREFS = ['/cours', '/quiz', '/examens', '/diagnostic'];

export function MobileNav({ resume }: { resume?: ResumeInfo | null }) {
  const path = usePathname();
  const { userId, hasFullAccess } = useSession();
  // Tant que l'élève n'a pas acheté, seuls les cours de base sont ouverts :
  // les autres onglets affichent un cadenas dans les deux menus mobiles.
  const locked = !hasFullAccess;
  const [open, setOpen] = useState(false);

  const allItems = useMemo(
    () => NAV_SECTIONS.flatMap((section) => section.items),
    [],
  );
  const primaryItems = useMemo(
    () =>
      PRIMARY_HREFS.map((href) => allItems.find((item) => item.href === href)).filter(
        (item): item is NavItem => Boolean(item),
      ),
    [allItems],
  );

  const accountItems: NavItem[] = [
    ...ACCOUNT_SECTION.items,
    ...(isAdminUser(userId) ? [ADMIN_ITEM] : []),
  ];

  // Le panneau « Plus » ne répète pas les onglets déjà présents dans la barre
  // du bas : il ne reste que le complément du menu, donc bien moins long.
  const secondarySections = useMemo(
    () =>
      NAV_SECTIONS.map((section) => ({
        ...section,
        items: section.items.filter((item) => !PRIMARY_HREFS.includes(item.href)),
      })).filter((section) => section.items.length > 0),
    [],
  );
  const onPrimaryRoute = primaryItems.some((item) => isNavItemActive(path, item.href));
  const plusActive = open || !onPrimaryRoute;

  // Ferme le panneau à chaque navigation.
  useEffect(() => {
    setOpen(false);
  }, [path]);

  // Verrouille le défilement et gère Échap pendant l'ouverture.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
        aria-label="Navigation principale"
      >
        <ul className="flex">
          {primaryItems.map((item) => {
            const active = isNavItemActive(path, item.href) && !open;
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                    active ? 'text-accent' : 'text-muted',
                  )}
                >
                  <span className="relative">
                    <item.icon className="h-5 w-5" />
                    {locked && LOCKED_HREFS.has(item.href) && (
                      <Lock
                        className="absolute -right-2 -top-1 h-3 w-3 rounded-full bg-surface text-faint"
                        aria-label="Réservé au parcours payant"
                      />
                    )}
                  </span>
                  <span>{item.shortLabel ?? item.label}</span>
                </Link>
              </li>
            );
          })}

          <li className="flex-1">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={open}
              className={cn(
                'flex w-full flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                plusActive ? 'text-accent' : 'text-muted',
              )}
            >
              <Menu className="h-5 w-5" />
              <span>Plus</span>
            </button>
          </li>
        </ul>
      </nav>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Tout le programme"
            className="anim-rise absolute inset-x-0 bottom-0 max-h-[86vh] overflow-y-auto rounded-t-2xl border-t border-border bg-surface px-4 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-3 scrollbar-none"
          >
            <div className="sticky top-0 z-10 -mx-4 mb-2 flex items-center justify-between bg-surface px-4 pb-2">
              <div>
                <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-border" />
                <div className="font-display text-sm font-semibold text-text">
                  Tout le programme
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-bg-soft hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {resume && (
              <Link
                href={`/cours/${resume.slug}`}
                onClick={() => setOpen(false)}
                className="group mb-4 flex items-center gap-3 rounded-xl border border-border bg-bg-soft/70 p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                    Reprendre · {resume.done}/{resume.total}
                  </div>
                  <div className="mt-0.5 truncate text-[13px] font-medium text-text">
                    {resume.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
              </Link>
            )}

            <div className="space-y-4">
              {secondarySections.map((section) => (
                <div key={section.id}>
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                    <section.icon className="h-3 w-3" />
                    {section.label}
                  </div>
                  <ul className="grid grid-cols-2 gap-1.5">
                    {section.items.map((item) => {
                      const active = isNavItemActive(path, item.href);
                      const itemLocked = locked && LOCKED_HREFS.has(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[12px] font-medium transition-colors',
                              active
                                ? 'border-accent/40 bg-accent/10 text-accent'
                                : 'border-border bg-bg-soft/50 text-text-soft',
                            )}
                          >
                            <item.icon
                              className={cn(
                                'h-3.5 w-3.5 shrink-0',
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
              ))}
            </div>

            <div className="mt-4 border-t border-border-soft pt-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                <ACCOUNT_SECTION.icon className="h-3 w-3" />
                {ACCOUNT_SECTION.label}
              </div>
              <ul className="grid grid-cols-2 gap-1.5">
                {accountItems.map((item) => {
                  const active = isNavItemActive(path, item.href);
                  const itemLocked = locked && LOCKED_HREFS.has(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[12px] font-medium transition-colors',
                          active
                            ? 'border-accent/40 bg-accent/10 text-accent'
                            : 'border-border bg-bg-soft/50 text-text-soft',
                        )}
                      >
                        <item.icon
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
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
      )}
    </>
  );
}