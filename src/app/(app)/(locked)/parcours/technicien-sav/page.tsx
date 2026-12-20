import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  FlaskConical,
  Users,
  Wrench,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SCENARIOS } from '@/content/diagnostics';
import { EXAMS } from '@/content/quizzes';
import {
  PARCOURS_TECHNICIEN_SAV,
  SAV_CASES,
  SAV_COURSE_COUNT,
  SAV_COURSE_SLUGS,
  coursesForModule,
  formatMinutes,
  weeklyPlanMinutes,
} from '@/content/parcours-technicien-sav';
import { atelierForWeek } from '@/content/sav-ateliers';
import { AtelierSemaine } from '@/components/parcours/AtelierSemaine';

const LEVEL_LABELS: Record<string, string> = {
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
  expert: 'Expert',
};

export default async function ParcoursTechnicienSavPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth');

  const lessons = await prisma.lesson.findMany({
    where: { slug: { in: SAV_COURSE_SLUGS } },
    select: { id: true, slug: true },
  });

  const completed = await prisma.lessonProgress.findMany({
    where: {
      userId: user.id,
      completed: true,
      lessonId: { in: lessons.map((lesson) => lesson.id) },
    },
    select: { lessonId: true },
  });

  const completedLessonIds = new Set(completed.map((progress) => progress.lessonId));
  const completedSlugs = new Set(
    lessons
      .filter((lesson) => completedLessonIds.has(lesson.id))
      .map((lesson) => lesson.slug),
  );

  const done = completedSlugs.size;
  const pct = Math.round((done / Math.max(1, SAV_COURSE_COUNT)) * 100);

  const orderedSlugs = PARCOURS_TECHNICIEN_SAV.modules.flatMap((m) => m.courseSlugs);
  const nextSlug =
    orderedSlugs.find((slug) => !completedSlugs.has(slug)) ?? orderedSlugs[0];
  const resumeLabel =
    done === 0
      ? 'Commencer la semaine 1'
      : done >= SAV_COURSE_COUNT
        ? 'Revoir le parcours'
        : "Reprendre où j'en suis";

  const moduleExam = (slug?: string) => EXAMS.find((exam) => exam.slug === slug);

  return (
    <div className="space-y-6">
      <section className="module-hero">
        <Link
          href="/cours"
          className="inline-flex items-center gap-1 text-xs text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Mes cours
        </Link>

        <div className="module-eyebrow mt-4">
          Parcours métier · {PARCOURS_TECHNICIEN_SAV.durationWeeks} semaines
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-2 max-w-2xl">
          {PARCOURS_TECHNICIEN_SAV.title}
        </h1>
        <p className="text-muted text-[15px] mt-2 max-w-2xl">
          {PARCOURS_TECHNICIEN_SAV.tagline}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="badge-muted inline-flex items-center gap-1">
            <Clock3 className="w-3.5 h-3.5" /> {PARCOURS_TECHNICIEN_SAV.weeklyHours} h / semaine
          </span>
          <span className="badge-muted inline-flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> {SAV_COURSE_COUNT} cours
          </span>
          <span className="badge-muted inline-flex items-center gap-1">
            <FlaskConical className="w-3.5 h-3.5" /> {SAV_CASES.length} études de cas
          </span>
          <span className="badge-muted inline-flex items-center gap-1">
            <Award className="w-3.5 h-3.5" /> 3 examens blancs
          </span>
        </div>

        <div className="mt-5 max-w-md">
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
      </section>

      <section className="space-y-4" aria-label="Programme des 12 semaines">
        {PARCOURS_TECHNICIEN_SAV.modules.map((module, i) => {
          const courses = coursesForModule(module);
          const moduleDone = module.courseSlugs.filter((slug) =>
            completedSlugs.has(slug),
          ).length;
          const exam = moduleExam(module.examSlug);
          const atelier = atelierForWeek(module.week);
          const diagnostics = module.diagnosticSlugs
            .map((slug) => SCENARIOS.find((scenario) => scenario.slug === slug))
            .filter((scenario): scenario is (typeof SCENARIOS)[number] => Boolean(scenario));

          return (
            <article
              key={module.slug}
              id={`semaine-${module.week}`}
              className={`module-frame anim-rise anim-rise-${(i % 4) + 1} scroll-mt-24`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="module-eyebrow">Semaine {module.week}</span>
                <span className="badge-muted tabular-nums inline-flex items-center gap-1">
                  <Clock3 className="w-3 h-3" /> {formatMinutes(weeklyPlanMinutes(module))}
                </span>
                {courses.length > 0 ? (
                  <span className="badge-muted tabular-nums">
                    {moduleDone} / {courses.length} cours
                  </span>
                ) : (
                  <span className="badge-muted">{SAV_CASES.length} études de cas</span>
                )}
                {exam && <span className="badge">{exam.title}</span>}
              </div>

              <h2 className="font-display text-lg font-semibold mt-2">{module.title}</h2>
              <p className="text-sm text-muted mt-1 max-w-3xl">{module.objective}</p>

              {courses.length > 0 && (
                <ul className="mt-4 space-y-1.5">
                  {courses.map((course) => {
                    const isDone = completedSlugs.has(course.slug);
                    return (
                      <li key={course.slug}>
                        <Link
                          href={`/cours/${course.slug}`}
                          className="flex items-center gap-2 text-sm group"
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                          ) : (
                            <Circle className="w-4 h-4 shrink-0 text-muted/60" />
                          )}
                          <span
                            className={
                              isDone
                                ? 'text-muted line-through decoration-muted/40'
                                : 'group-hover:underline underline-offset-4'
                            }
                          >
                            {course.title}
                          </span>
                          <span className="text-xs text-muted tabular-nums ml-auto shrink-0">
                            {course.durationMin} min
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="mt-5 grid sm:grid-cols-3 gap-3 border-t border-border pt-4">
                <div>
                  <div className="module-eyebrow inline-flex items-center gap-1">
                    <Wrench className="w-3.5 h-3.5" /> Atelier
                  </div>
                  <p className="text-xs text-muted mt-1.5 leading-relaxed">{module.practice}</p>
                </div>
                <div>
                  <div className="module-eyebrow inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> Client
                  </div>
                  <p className="text-xs text-muted mt-1.5 leading-relaxed">{module.clientSkill}</p>
                </div>
                <div>
                  <div className="module-eyebrow inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Livrable
                  </div>
                  <p className="text-xs text-muted mt-1.5 leading-relaxed">{module.deliverable}</p>
                </div>
              </div>

              {atelier && <AtelierSemaine atelier={atelier} />}

              {(diagnostics.length > 0 || exam) && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {diagnostics.map((scenario) => (
                    <Link
                      key={scenario.slug}
                      href={`/diagnostic/${scenario.slug}`}
                      className="badge-muted hover:text-text transition-colors"
                    >
                      Diagnostic · {scenario.title}
                    </Link>
                  ))}
                  {exam && (
                    <Link
                      href={`/examens/${exam.slug}`}
                      className="badge-muted hover:text-text transition-colors"
                    >
                      Examen · {exam.title}
                    </Link>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>

      <section className="space-y-4" aria-labelledby="sav-cases-title">
        <div>
          <div className="module-eyebrow">Semaine 12 · Capstone</div>
          <h2
            id="sav-cases-title"
            className="font-display text-2xl font-semibold tracking-tight mt-2"
          >
            Trois interventions complètes
          </h2>
          <p className="text-sm text-muted mt-1 max-w-2xl">
            Des cas volontairement ambigus, comme en SAV réel. Lis l&apos;énoncé, rédige ta
            fiche d&apos;intervention, puis compare avec le diagnostic attendu.
          </p>
        </div>

        {SAV_CASES.map((savCase, i) => (
          <details key={savCase.slug} className="module-frame group">
            <summary className="cursor-pointer list-none">
              <div className="flex flex-wrap items-center gap-2">
                <span className="module-eyebrow">Étude de cas {i + 1}</span>
                <span className="badge-muted">{LEVEL_LABELS[savCase.level]}</span>
              </div>
              <h3 className="font-display text-lg font-semibold mt-2 group-open:text-text">
                {savCase.title}
              </h3>
              <p className="text-sm text-muted mt-1">{savCase.context}</p>
            </summary>

            <div className="mt-5 border-t border-border pt-4 space-y-5 text-sm">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <h4 className="module-eyebrow">Symptômes</h4>
                  <ul className="mt-2 space-y-1 text-muted list-disc list-inside">
                    {savCase.symptoms.map((symptom) => (
                      <li key={symptom}>{symptom}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="module-eyebrow">Indices</h4>
                  <ul className="mt-2 space-y-1 text-muted list-disc list-inside">
                    {savCase.clues.map((clue) => (
                      <li key={clue}>{clue}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="module-eyebrow">Mission</h4>
                <p className="mt-2 text-muted">{savCase.mission}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <h4 className="module-eyebrow">Diagnostic attendu</h4>
                  <p className="mt-2 text-muted">{savCase.expectedDiagnosis}</p>
                </div>
                <div>
                  <h4 className="module-eyebrow">Solution attendue</h4>
                  <p className="mt-2 text-muted">{savCase.expectedSolution}</p>
                </div>
              </div>

              <div>
                <h4 className="module-eyebrow inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Angle client
                </h4>
                <p className="mt-2 text-muted">{savCase.clientAngle}</p>
              </div>

              <Link
                href={`/diagnostic/${savCase.diagnosticSlug}`}
                className="btn-outline text-xs"
              >
                S&apos;entraîner sur ce scénario <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}