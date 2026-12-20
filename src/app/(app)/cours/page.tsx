import Link from 'next/link';
import { Metadata } from 'next';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  FileCheck2,
  Gift,
  Layers,
  Lock,
  MessagesSquare,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { canAccess } from '@/lib/plans';
import { EXAMS } from '@/content/quizzes';
import { atelierForWeek } from '@/content/sav-ateliers';
import { AtelierSemaine } from '@/components/parcours/AtelierSemaine';
import {
  FREE_PREVIEW_COUNT,
  PARCOURS_TECHNICIEN_SAV,
  SAV_COURSE_COUNT,
  SAV_COURSE_SLUGS,
  coursesForModule,
  formatMinutes,
  weeklyPlanMinutes,
} from '@/content/parcours-technicien-sav';

export const metadata: Metadata = {
  title: 'Cours · Parcours Technicien SAV | HardwarePC',
  description:
    'Les cours du parcours Technicien SAV, répartis sur 12 semaines : composants, diagnostic, montage et relation client.',
};

export default async function CoursesPage() {
  const user = await getCurrentUser();
  const hasFullAccess = canAccess(user?.plan, 'courses_full', user?.id);

  // Le catalogue pédagogique est statique : si la base n'est pas disponible
  // (production non alimentée), la page reste affichable sans progression.
  let lessons: { id: string; slug: string }[] = [];
  try {
    lessons = await prisma.lesson.findMany({
      where: { slug: { in: SAV_COURSE_SLUGS } },
      select: { id: true, slug: true },
    });
  } catch {
    lessons = [];
  }

  let completed: { lessonId: string }[] = [];
  if (user) {
    try {
      completed = await prisma.lessonProgress.findMany({
        where: {
          userId: user.id,
          completed: true,
          lessonId: { in: lessons.map((lesson) => lesson.id) },
        },
        select: { lessonId: true },
      });
    } catch {
      completed = [];
    }
  }

  const completedIds = new Set(completed.map((progress) => progress.lessonId));
  const completedSlugs = new Set(
    lessons.filter((lesson) => completedIds.has(lesson.id)).map((lesson) => lesson.slug),
  );

  const totalDone = completedSlugs.size;
  const totalPct = Math.round((totalDone / Math.max(1, SAV_COURSE_COUNT)) * 100);

  return (
    <div className="space-y-8">
      {/* ============================================================
          HERO
          ============================================================ */}
      <section className="module-hero">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="module-eyebrow flex items-center gap-2">
              <Compass className="w-3.5 h-3.5" /> Parcours Technicien SAV
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-text">
              Cours
            </h1>
            <p className="text-muted text-[15px] max-w-xl leading-relaxed">
              Les {SAV_COURSE_COUNT} cours du programme, rangés dans l&apos;ordre des{' '}
              {PARCOURS_TECHNICIEN_SAV.durationWeeks} semaines. Chaque leçon mêle théorie,
              exemples concrets et erreurs fréquentes.
            </p>
            <Link
              href="/parcours-technicien-sav"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4"
            >
              Voir le programme détaillé <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            {!hasFullAccess && (
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <Gift className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                <span>
                  Les {FREE_PREVIEW_COUNT} premières leçons sont offertes.{' '}
                  <Link
                    href="/parcours-technicien-sav#tarif"
                    className="font-medium text-accent hover:underline underline-offset-4"
                  >
                    Débloquer les {SAV_COURSE_COUNT} cours
                  </Link>
                </span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 w-full sm:w-auto sm:min-w-[340px]">
            <KpiTile
              icon={<Layers className="w-3.5 h-3.5" />}
              label="Semaines"
              value={PARCOURS_TECHNICIEN_SAV.durationWeeks}
            />
            <KpiTile
              icon={<BookOpen className="w-3.5 h-3.5" />}
              label="Cours"
              value={SAV_COURSE_COUNT}
            />
            <KpiTile
              icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              label="Progression"
              value={`${totalPct} %`}
              accent
            />
          </div>
        </div>
      </section>

      {/* ============================================================
          PROGRESSION GLOBALE
          ============================================================ */}
      <section className="module-frame anim-rise anim-rise-1">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="module-eyebrow mb-1">Vue d&apos;ensemble</div>
            <div className="text-sm text-muted">
              <span className="text-text font-semibold tabular-nums">{totalDone}</span>
              <span> / {SAV_COURSE_COUNT} cours terminés</span>
            </div>
          </div>
          <span className="badge tabular-nums">{totalPct} %</span>
        </div>
        <div className="h-1.5 rounded-full bg-bg-soft overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-accent-soft transition-all duration-700 ease-smooth"
            style={{ width: `${totalPct}%` }}
          />
        </div>
      </section>

      {/* ============================================================
          LES 12 SEMAINES
          ============================================================ */}
      {PARCOURS_TECHNICIEN_SAV.modules.map((module, i) => {
        const courses = coursesForModule(module);
        const moduleDone = module.courseSlugs.filter((slug) =>
          completedSlugs.has(slug),
        ).length;
        const modulePct = Math.round((moduleDone / Math.max(1, courses.length)) * 100);
        const exam = module.examSlug
          ? EXAMS.find((item) => item.slug === module.examSlug)
          : undefined;
        const atelier = atelierForWeek(module.week);

        return (
          <section
            key={module.slug}
            id={`semaine-${module.week}`}
            className={`module-frame anim-rise anim-rise-${(i % 4) + 1} scroll-mt-24`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="module-eyebrow">Semaine {module.week}</span>
              {courses.length > 0 && (
                <span className="badge-muted tabular-nums">
                  {moduleDone} / {courses.length} cours
                </span>
              )}
              {exam && (
                <Link
                  href={`/examens/${exam.slug}`}
                  className="badge hover:opacity-80 transition-opacity inline-flex items-center gap-1"
                >
                  <FileCheck2 className="w-3.5 h-3.5" /> {exam.title}
                </Link>
              )}
            </div>

            <h2 className="font-display text-xl font-semibold tracking-tight mt-2">
              {module.title}
            </h2>
            <p className="text-sm text-muted mt-1 max-w-3xl">{module.objective}</p>

            {/* Plan de la semaine : 4 étapes guidées, 2 h 30 à 3 h au total. */}
            <div className="mt-4 rounded-xl border border-border bg-bg-soft/50 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                  Plan de la semaine
                </span>
                <span className="badge-muted tabular-nums inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />{' '}
                  {formatMinutes(weeklyPlanMinutes(module))}
                </span>
              </div>
              <ol className="mt-2.5 space-y-2">
                {module.weeklyPlan.map((step, stepIndex) => (
                  <li key={step.label} className="flex items-start gap-2.5">
                    <span className="mt-0.5 w-5 h-5 shrink-0 rounded-md border border-border bg-surface grid place-items-center text-[10px] font-semibold tabular-nums text-faint">
                      {stepIndex + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-text">
                        {step.label}
                        <span className="ml-1.5 text-xs font-normal tabular-nums text-faint">
                          · {step.minutes} min
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-0.5 leading-relaxed">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {atelier && <AtelierSemaine atelier={atelier} />}

            {courses.length > 0 ? (
              <>
                <div className="mt-4 h-1 rounded-full bg-bg-soft overflow-hidden max-w-md">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${modulePct}%` }}
                  />
                </div>

                <ul className="mt-4 grid sm:grid-cols-2 gap-2.5">
                  {courses.map((course, index) => {
                    const isDone = completedSlugs.has(course.slug);
                    const isPreview = SAV_COURSE_SLUGS.indexOf(course.slug) < FREE_PREVIEW_COUNT;
                    const isLocked = !hasFullAccess && !isPreview;
                    return (
                      <li key={course.slug}>
                        <Link
                          href={`/cours/${course.slug}`}
                          className="group flex items-center gap-3 p-3.5 rounded-xl border border-border bg-surface hover:border-accent/40 transition-colors"
                        >
                          <div
                            className={`w-9 h-9 shrink-0 rounded-lg grid place-items-center border ${
                              isDone
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                : 'bg-bg-soft border-border text-faint group-hover:text-accent group-hover:border-accent/30'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <span className="text-xs font-semibold tabular-nums">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-text truncate">
                              {course.title}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted mt-0.5">
                              <Clock className="w-3 h-3" />
                              <span className="tabular-nums">{course.durationMin} min</span>
                              <span className="text-faint">·</span>
                              <span className="capitalize">{course.level}</span>
                            </div>
                          </div>
                          {!hasFullAccess && isPreview && (
                            <span className="badge-muted shrink-0">Offert</span>
                          )}
                          {isLocked ? (
                            <Lock
                              className="w-4 h-4 shrink-0 text-faint"
                              aria-label="Réservé au parcours"
                            />
                          ) : (
                            <ChevronRight className="w-4 h-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 grid sm:grid-cols-2 gap-2.5">
                  <WeekCallout
                    icon={<MessagesSquare className="w-3.5 h-3.5" />}
                    label="Relation client"
                    text={module.clientSkill}
                  />
                  <WeekCallout
                    icon={<FileCheck2 className="w-3.5 h-3.5" />}
                    label="Livrable"
                    text={module.deliverable}
                  />
                </div>
              </>
            ) : (
              <p className="text-sm text-muted mt-4">
                Cette semaine est consacrée au capstone et aux études de cas. Rends-toi sur
                le parcours pour les ouvrir.
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

function KpiTile({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  accent?: boolean;
}) {
  return (
    <div className={`card-depth p-3.5 ${accent ? 'ring-1 ring-accent/30' : ''}`}>
      <div className="flex items-center gap-1.5 text-xs font-medium text-faint">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1.5 font-display text-xl sm:text-2xl font-semibold tabular-nums text-text">
        {value}
      </div>
    </div>
  );
}

function WeekCallout({
  icon,
  label,
  text,
}: {
  icon: React.ReactNode;
  label: string;
  text: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-faint">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-1 text-xs text-muted leading-relaxed">{text}</p>
    </div>
  );
}