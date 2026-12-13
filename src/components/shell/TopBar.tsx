import { getCurrentUser } from '@/lib/auth';
import { getLevel } from '@/lib/xp';
import Link from 'next/link';
import { Flame, User } from 'lucide-react';

export async function TopBar() {
  const user = await getCurrentUser();
  if (!user) return null;
  const lvl = getLevel(user.xp);
  return (
    <header
      className="h-[68px] sticky top-0 z-20 flex items-center px-6 sm:px-10 gap-4 backdrop-blur border-b border-border-soft"
      style={{ background: 'color-mix(in srgb, var(--color-bg) 85%, transparent)' }}
    >

      {/* Niveau + barre XP */}
      <div className="hidden md:flex items-center gap-4 flex-1 min-w-0 max-w-sm">
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs font-medium text-faint">Niv.</span>
          <span className="font-display font-semibold text-sm text-text tabular-nums">{lvl.current.level}</span>
          <span className="hidden lg:block text-xs text-muted">{lvl.current.title}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="h-1.5 rounded-full overflow-hidden bg-border">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent to-accent-soft transition-all duration-700"
              style={{ width: `${lvl.progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-1 text-xs font-medium text-faint tabular-nums">
            <span>{user.xp} XP</span>
            <span>{lvl.next.xpRequired} XP</span>
          </div>
        </div>
      </div>

      <div className="flex-1" />

      {/* Streak + Profil */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border border-border bg-surface">
          <Flame className="w-4 h-4 text-warning" />
          <span className="font-display font-semibold tabular-nums text-text">{user.streak}</span>
          <span className="text-xs hidden sm:inline text-muted">jours</span>
        </div>
        <Link
          href="/profil"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full font-medium text-sm text-text border border-border bg-surface transition-colors hover:border-accent/40 hover:text-accent"
        >
          <User className="w-4 h-4 text-faint" />
          <span className="max-w-[10rem] truncate">{user.username}</span>
        </Link>
      </div>
    </header>
  );
}