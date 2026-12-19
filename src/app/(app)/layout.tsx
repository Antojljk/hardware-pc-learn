import { Sidebar } from '@/components/shell/Sidebar';
import { TopBar } from '@/components/shell/TopBar';
import { MobileNav } from '@/components/shell/MobileNav';
import { SessionProvider } from '@/components/shell/SessionProvider';
import type { ResumeInfo } from '@/components/shell/navigation';
import { getCurrentUser } from '@/lib/auth';
import { canAccess } from '@/lib/plans';
import { prisma } from '@/lib/prisma';
import { COURSES } from '@/content/courses';
import {
  PARCOURS_TECHNICIEN_SAV,
  SAV_COURSE_COUNT,
  SAV_COURSE_SLUGS,
  SAV_MODULES,
} from '@/content/parcours-technicien-sav';

// Prochaine leçon à ouvrir : la carte « Reprendre » de la navigation.
// Lecture base tolérante aux pannes (production non alimentée → parcours vierge).
async function loadResume(userId: string): Promise<ResumeInfo | null> {
  const orderedSlugs = PARCOURS_TECHNICIEN_SAV.modules.flatMap((module) => module.courseSlugs);
  if (orderedSlugs.length === 0) return null;

  let completedSlugs = new Set<string>();
  try {
    const lessons = await prisma.lesson.findMany({
      where: { slug: { in: SAV_COURSE_SLUGS } },
      select: { id: true, slug: true },
    });
    const progress = await prisma.lessonProgress.findMany({
      where: {
        userId,
        completed: true,
        lessonId: { in: lessons.map((lesson) => lesson.id) },
      },
      select: { lessonId: true },
    });
    const doneIds = new Set(progress.map((entry) => entry.lessonId));
    completedSlugs = new Set(
      lessons.filter((lesson) => doneIds.has(lesson.id)).map((lesson) => lesson.slug),
    );
  } catch {
    completedSlugs = new Set();
  }

  const nextSlug = orderedSlugs.find((slug) => !completedSlugs.has(slug)) ?? orderedSlugs[0];
  const savModule = SAV_MODULES.find((module) => module.courseSlugs.includes(nextSlug));
  const course = COURSES.find((item) => item.slug === nextSlug);

  return {
    slug: nextSlug,
    title: course?.title ?? 'Commencer le parcours',
    week: savModule?.week ?? 1,
    done: completedSlugs.size,
    total: SAV_COURSE_COUNT,
    percent: Math.round((completedSlugs.size / Math.max(1, SAV_COURSE_COUNT)) * 100),
  };
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const hasFullAccess = canAccess(user?.plan, 'courses_full', user?.id);

  // Deux niveaux d'accès :
  //  - (app) reste ouvert : tableau de bord, cours de base (8 leçons offertes),
  //    page de tarif et gestion du compte ;
  //  - (app)/(locked) n'est visible qu'après l'achat : le layout du groupe
  //    affiche un mur d'achat à la place des autres onglets.
  // Ce booléen sert uniquement à afficher un cadenas dans les menus.
  const resume = user ? await loadResume(user.id) : null;

  return (
    <SessionProvider
      username={user?.username ?? null}
      userId={user?.id ?? null}
      hasFullAccess={hasFullAccess}
    >
      <div className="min-h-screen flex bg-bg text-text">
        <Sidebar resume={resume} />
        <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
          <TopBar />
          <main className="flex-1 px-6 sm:px-10 py-10 pb-28 lg:pb-12 max-w-7xl w-full mx-auto">
            {children}
          </main>
          <MobileNav resume={resume} />
        </div>
      </div>
    </SessionProvider>
  );
}
