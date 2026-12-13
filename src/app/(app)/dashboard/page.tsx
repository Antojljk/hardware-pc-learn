import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Circle,
  Compass,
  FileCheck2,
  FlaskConical,
  Flame,
  PcCase,
  Stethoscope,
  Target,
  Trophy,
  Users,
  Wrench,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { computeDomainMastery, unlockBadges, updateStreak } from '@/lib/gamification';
import { getLevel, DOMAINS, masteryColor } from '@/lib/xp';
import { DomainProgress } from '@/components/DomainProgress';
import { EXAMS } from '@/content/quizzes';
import {
  PARCOURS_TECHNICIEN_SAV,
  SAV_CASES,
  SAV_COURSE_COUNT,
  SAV_COURSE_SLUGS,
  coursesForModule,
} from '@/content/parcours-technicien-sav';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth');

  const [mastery, attempts, lessons, completed, badges, _streakUpdate, _badgeUnlock] =
    await Promise.all([
      computeDomainMastery(user.id),
      prisma.quizAttempt.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.lesson.findMany({
        where: { slug: { in: SAV_COURSE_SLUGS } },
        select: { id: true, slug: true },
      }),
      prisma.lessonProgress.findMany({
        where: { userId: user.id, completed: true },
        select: { lessonId: true },
      }),
      prisma.badgesOnUsers.findMany({
        where: { userId: user.id },
        include: { badge: true },
      }),
      updateStreak(user.id),
      unlockBadges(user.id),
    ]);

  // To avoid unused-vars ESLint error on these:
  void _streakUpdate;
  void _badgeUnlock;

  const completedIds = new Set(completed.map((progress) => progress.lessonId));
  const completedSlugs = new Set(
    lessons.filter((lesson) => completedIds.has(lesson.id)).map((lesson) => lesson.slug),
  );

  const done = completedSlugs.size;
  const pct = Math.round((done / Math.max(1, SAV_COURSE_COUNT)) * 100);

  const orderedSlugs = PARCOURS_TECHNICIEN_SAV.modules.flatMap((m) => m.courseSlugs);
  const nextSlug = orderedSlugs.find((slug) => !completedSlugs.has(slug)) ?? orderedSlugs[0];
  const nextCourse = orderedSlugs.includes(nextSlug)
    ? PARCOURS_TECHNICIEN_SAV.modules
        .flatMap((m) => coursesForModule(m))
        .find((course) => course.slug === nextSlug)
    : undefined;
  const resumeLabel =
    done === 0
      ? 'Commencer la semaine 1'
      : done >= SAV_COURSE_COUNT
        ? 'Revoir le parcours'
        : "Reprendre où j'en suis";

  const moduleStates = PARCOURS_TECHNICIEN_SAV.modules.map((module) => {
    const courses = coursesForModule(module);
    const moduleDone = module.courseSlugs.filter((slug) => completedSlugs.has(slug)).length;
    return { module, courses, moduleDone };
  });

  const firstIncomplete = moduleStates.findIndex(
    ({ courses, moduleDone }) => courses.length > 0 && moduleDone < courses.length,
  );
  // findIndex renvoie -1 quand tout est terminé : on affiche alors la dernière semaine.
  const activeIndex = firstIncomplete === -1 ? moduleStates.length - 1 : firstIncomplete;
  const activeState = moduleStates[activeIndex];
  const activeModule = activeState.module;
  const activeCourses = activeState.courses;
  const activeExam = activeModule.examSlug
    ? EXAMS.find((exam) => exam.slug === activeModule.examSlug)
    : undefined;

  const lvl = getLevel(user.xp);
  const avgScore = attempts.length
    ? Math.round(
        attempts.reduce((sum, a) => sum + (a.score / Math.max(1, a.total)) * 100, 0) /
          attempts.length,
      )
    : 0;

  const domainEntries = DOMAINS.map((d) => ({
    key: d.key,
    label: d.label,
    value: mastery[d.key] ?? 0,
  })).sort((a, b) => b.value - a.value);

  const weakDomains = domainEntries
    .slice()
    .sort((a, b) => a.value - b.value)
    .filter((d) => d.value < 65)
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* ============================================================
          HERO · vision parcours
          ============================================================ */}
      <section className="module-hero">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="module-eyebrow">
              Parcours Technicien SAV · Semaine {activeModule.week} sur{' '}
              {PARCOURS_TECHNICIEN_SAV.durationWeeks}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-text">
              Salut {user.username}
            </h1>
            <p className="text-muted text-[15px] max-w-xl leading-relaxed">
              Un seul objectif&nbsp;: devenir technicien SAV. Ton programme est jalonné de
              12 semaines, {SAV_COURSE_COUNT} cours et {SAV_CASES.length} interventions
              complètes.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="badge-muted inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> {SAV_COURSE_COUNT} cours
              </span>
              <span className="badge-muted inline-flex items-center gap-1">
                <FlaskConical className="w-3.5 h-3.5" /> {SAV_CASES.length} études de cas
              </span>
              <span className="badge-muted inline-flex items-center gap-1">
                <FileCheck2 className="w-3.5 h-3.5" /> 3 examens blancs
              </span>
            </div>

            <div className="pt-3 max-w-md">
              <div className="flex items-center justify-between text-xs text-muted mb-1.5 tabular-nums">
                <span>
                  {done} / {SAV_COURSE_COUNT} cours terminés
                </span>
                <span>{pct} %</span>
              </div>
              <div className="h-1.5 rounded-full bg-bg-soft overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-accent-soft transition-all duration-500 ease-smooth"
                  style={{ width: `${pct}%` }}
                />
              </div>
              {nextSlug && (
                <Link href={`/cours/${nextSlug}`} className="btn-primary text-sm mt-4">
                  {resumeLabel} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto sm:min-w-[340px]">
            <Stat icon={Compass} label="Parcours" value={`${pct} %`} />
            <Stat icon={Flame} label="Série" value={`${user.streak} j`} />
            <Stat icon={Target} label="Score récent" value={`${avgScore} %`} />
            <Stat icon={Trophy} label="Badges" value={String(badges.length)} />
          </div>
        </div>
      </section>

      {/* ============================================================
          CETTE SEMAINE
          ============================================================ */}
      <section className="module-frame anim-rise anim-rise-1">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="module-eyebrow">Cette semaine</span>
            <span className="badge-muted">Semaine {activeModule.week}</span>
            {activeExam && <span className="badge">{activeExam.title}</span>}
          </div>
          <Link
            href={`/parcours/technicien-sav#semaine-${activeModule.week}`}
            className="text-xs font-medium text-muted hover:text-accent transition-colors inline-flex items-center gap-1"
          >
            Voir dans le parcours <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <h2 className="font-display text-2xl font-semibold tracking-tight text-text">
          {activeModule.title}
        </h2>
        <p className="text-sm text-muted mt-1 max-w-3xl">{activeModule.objective}</p>

        <div className="mt-5 grid lg:grid-cols-2 gap-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-faint mb-2">
              Cours de la semaine
            </div>
            {activeCourses.length > 0 ? (
              <ul className="space-y-1.5">
                {activeCourses.map((course) => {
                  const isDone = completedSlugs.has(course.slug);
                  return (
                    <li key={course.slug}>
                      <Link
                        href={`/cours/${course.slug}`}
                        className="flex items-center gap-2 py-1 text-sm group"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                        ) : (
                          <Circle className="w-4 h-4 shrink-0 text-faint" />
                        )}
                        <span
                          className={
                            isDone
                              ? 'text-muted line-through decoration-muted/40'
                              : 'text-text group-hover:text-accent transition-colors'
                          }
                        >
                          {course.title}
                        </span>
                        <span className="text-xs text-faint tabular-nums ml-auto shrink-0">
                          {course.durationMin} min
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted">
                Cette semaine se termine par les {SAV_CASES.length} études de cas du
                capstone, disponibles dans le parcours.
              </p>
            )}

            {nextSlug && (
              <Link
                href={`/cours/${nextSlug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4"
              >
                Ouvrir {nextCourse ? `« ${nextCourse.title} »` : 'le prochain cours'}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div className="grid sm:grid-cols-1 gap-3">
            <MiniBlock icon={Wrench} label="Atelier">
              {activeModule.practice}
            </MiniBlock>
            <MiniBlock icon={Users} label="Client">
              {activeModule.clientSkill}
            </MiniBlock>
            <MiniBlock icon={Award} label="Livrable">
              {activeModule.deliverable}
            </MiniBlock>
          </div>
        </div>
      </section>

      {/* ============================================================
          LES 12 SEMAINES
          ============================================================ */}
      <section>
        <div className="flex items-end justify-between gap-3 mb-4">
          <h2 className="section-title">Le programme, semaine par semaine</h2>
          <Link
            href="/parcours/technicien-sav"
            className="text-xs font-medium text-muted hover:text-accent transition-colors inline-flex items-center gap-1"
          >
            Tout voir <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {moduleStates.map(({ module, courses, moduleDone }, i) => {
            const modulePct = Math.round((moduleDone / Math.max(1, courses.length)) * 100);
            const isCurrent = i === activeIndex;
            return (
              <Link
                key={module.slug}
                href={`/parcours/technicien-sav#semaine-${module.week}`}
                className={`card-depth lift-3d group p-4 anim-rise anim-rise-${(i % 4) + 1}`}
                style={
                  isCurrent
                    ? { boxShadow: 'inset 0 0 0 1.5px var(--color-accent)' }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold uppercase tracking-[0.1em] text-faint">
                    Semaine {module.week}
                  </span>
                  {courses.length > 0 ? (
                    <span className="tabular-nums text-faint">
                      {moduleDone}/{courses.length}
                    </span>
                  ) : (
                    <span className="text-faint">Capstone</span>
                  )}
                </div>
                <div className="font-display font-semibold text-sm text-text mt-1.5 group-hover:text-accent transition-colors">
                  {module.title}
                </div>
                <div className="mt-3 h-1 rounded-full bg-bg-soft overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${modulePct}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ============================================================
          PROGRESSION PAR DOMAINE + À RENFORCER
          ============================================================ */}
      <section className="grid lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2">
          <div className="flex items-end justify-between gap-3 mb-4">
            <h2 className="section-title">Maîtrise par domaine</h2>
            <span className="text-xs text-faint tabular-nums">
              Niveau {lvl.current.level} · {lvl.current.title}
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {domainEntries.map((d) => (
              <DomainProgress
                key={d.key}
                label={d.label}
                value={d.value}
                color={masteryColor(d.value)}
              />
            ))}
          </div>
        </div>

        <article className="card-depth p-5">
          <h2 className="section-title flex items-center gap-2">
            <Target className="w-4 h-4 text-accent" /> À renforcer
          </h2>
          {weakDomains.length === 0 ? (
            <p className="text-sm text-muted mt-3">
              Aucun domaine sous le seuil. Continue à varier les quiz.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {weakDomains.map((d) => (
                <li
                  key={d.key}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-text truncate">{d.label}</div>
                    <div className="text-xs text-faint tabular-nums mt-0.5">
                      {d.value} % de maîtrise
                    </div>
                  </div>
                  <Link
                    href={`/quiz?category=${d.key}`}
                    className="btn-outline text-xs py-1.5 shrink-0"
                  >
                    S&apos;entraîner
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {/* ============================================================
          BADGES
          ============================================================ */}
      {badges.length > 0 && (
        <section className="module-frame anim-rise anim-rise-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <Trophy className="w-4 h-4 text-warning" /> Badges débloqués
            </h2>
            <span className="badge-muted tabular-nums">{badges.length}</span>
          </div>
          <ul className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <li key={b.badge.id} className="badge">
                <Award className="w-3.5 h-3.5" />
                <span>{b.badge.name}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ============================================================
          OUTILS D'ENTRAÎNEMENT
          ============================================================ */}
      <section>
        <div className="flex items-end justify-between gap-3 mb-4">
          <h2 className="section-title">S&apos;entraîner</h2>
          <span className="text-xs text-faint">Au-delà des cours</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <QuickLink
            href="/diagnostic"
            icon={Stethoscope}
            title="Diagnostic"
            desc="Pannes réelles"
          />
          <QuickLink
            href="/quiz"
            icon={Brain}
            title="Quiz"
            desc="Vérifie tes acquis"
          />
          <QuickLink
            href="/examens"
            icon={FileCheck2}
            title="Examens blancs"
            desc="Conditions réelles"
          />
          <QuickLink
            href="/constructeur"
            icon={PcCase}
            title="Constructeur PC"
            desc="Assemble une config"
          />
        </div>
      </section>

      {/* ============================================================
          CTA final
          ============================================================ */}
      <section className="card-highlight anim-rise anim-rise-3">
        <div className="flex flex-col items-center text-center gap-5 py-8">
          <span className="badge border-border text-muted bg-transparent">
            {PARCOURS_TECHNICIEN_SAV.durationWeeks} semaines · {SAV_COURSE_COUNT} cours
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-text max-w-[44rem]">
            Un parcours, un métier. Continue là où tu t&apos;es arrêté.
          </h2>
          <p className="text-muted max-w-[28rem]">
            {PARCOURS_TECHNICIEN_SAV.tagline}
          </p>
          <Link href="/parcours/technicien-sav" className="btn-primary mt-2">
            Ouvrir mon parcours <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

/* ─────────────────────────────── helpers ─────────────────────────────── */

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="card-depth p-3.5">
      <div className="flex items-center gap-1.5 text-xs font-medium text-faint">
        <Icon className="w-3.5 h-3.5" /> {label}
      </div>
      <div className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-text">
        {value}
      </div>
    </div>
  );
}

function MiniBlock({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border-soft bg-bg-soft/60 p-3.5">
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-faint">
        <Icon className="w-3.5 h-3.5" /> {label}
      </div>
      <p className="text-sm text-muted mt-1.5 leading-relaxed">{children}</p>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <Link href={href} className="card-depth lift-3d p-5 group flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-lg grid place-items-center bg-accent/10">
          <Icon className="w-4 h-4 text-accent" />
        </div>
        <ArrowRight className="w-4 h-4 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
      </div>
      <div>
        <div className="font-medium text-sm text-text">{title}</div>
        <div className="text-xs text-muted mt-0.5">{desc}</div>
      </div>
    </Link>
  );
}