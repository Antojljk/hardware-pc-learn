import {
  CheckCircle2,
  Clock3,
  FileText,
  MessageSquare,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  atelierMinutes,
  type SAVAtelier,
} from '@/content/sav-ateliers';

/**
 * Atelier pratique d'une semaine : étapes minutées, entraînement client,
 * gabarits, auto-évaluation et grille de réussite.
 *
 * Composant serveur : le repli/dépli est géré par `<details>`, sans JavaScript.
 * L'atelier détaille les étapes pratiques du plan de la semaine ; sa durée est
 * donc comprise dans les 2 h 30 à 3 h affichées par le plan.
 */
export function AtelierSemaine({ atelier }: { atelier: SAVAtelier }) {
  const total = atelierMinutes(atelier);

  return (
    <details
      id={`atelier-semaine-${atelier.week}`}
      className="group mt-4 rounded-xl border border-border bg-surface scroll-mt-24"
    >
      <summary className="cursor-pointer list-none p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="module-eyebrow inline-flex items-center gap-1">
            <Wrench className="w-3.5 h-3.5" /> Atelier pratique détaillé
          </span>
          <span className="badge-muted tabular-nums inline-flex items-center gap-1">
            <Clock3 className="w-3 h-3" /> {total} min
          </span>
          <span className="badge-muted">Compris dans le plan</span>
          <span className="ml-auto text-xs text-muted group-open:hidden">Ouvrir</span>
          <span className="ml-auto hidden text-xs text-muted group-open:inline">Refermer</span>
        </div>
        <h3 className="mt-2 font-display text-base font-semibold text-text">{atelier.title}</h3>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">{atelier.brief}</p>
      </summary>

      <div className="space-y-6 border-t border-border p-4 text-sm">
        <section>
          <h4 className="module-eyebrow">Matériel et préparation</h4>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {atelier.tools.map((tool) => (
              <li key={tool} className="badge-muted">
                {tool}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4 className="module-eyebrow">Étapes minutées</h4>
          <ol className="mt-2 space-y-3">
            {atelier.steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-lg border border-border bg-bg-soft/50 p-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-border bg-surface text-[10px] font-semibold tabular-nums text-faint">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-medium text-text">{step.title}</span>
                      <span className="text-xs tabular-nums text-faint">
                        {step.minutes} min
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                      {step.task}
                    </p>
                    <p className="mt-2 flex items-start gap-1.5 text-xs text-emerald-600">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        <span className="font-medium">Point de contrôle :</span>{' '}
                        <span className="text-muted">{step.checkpoint}</span>
                      </span>
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h4 className="module-eyebrow inline-flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" /> Entraînement client
          </h4>
          <p className="mt-2 leading-relaxed text-muted">{atelier.clientDrill.situation}</p>

          <div className="mt-3 space-y-2">
            {atelier.clientDrill.exchange.map((line, index) => {
              const isClient = line.speaker === 'client';
              return (
                <div
                  key={`${line.speaker}-${index}`}
                  className={isClient ? 'flex justify-start' : 'flex justify-end'}
                >
                  <div
                    className={`max-w-[85%] rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                      isClient
                        ? 'border-border bg-bg-soft text-muted'
                        : 'border-accent/20 bg-accent/10 text-text'
                    }`}
                  >
                    <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                      {isClient ? 'Client' : 'Technicien'}
                    </span>
                    {line.text}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3">
            <div className="text-xs font-medium text-red-500">À éviter</div>
            <ul className="mt-1.5 space-y-1">
              {atelier.clientDrill.pitfalls.map((pitfall) => (
                <li key={pitfall} className="flex items-start gap-1.5 text-xs text-muted">
                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                  <span>{pitfall}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h4 className="module-eyebrow inline-flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> Gabarits à recopier
          </h4>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {atelier.templates.map((template) => (
              <div key={template.title} className="rounded-lg border border-border p-3">
                <div className="text-xs font-medium text-text">{template.title}</div>
                <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-muted">
                  {template.fields.map((field) => (
                    <li key={field}>{field}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h4 className="module-eyebrow inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Auto-évaluation
          </h4>
          <div className="mt-2 space-y-2">
            {atelier.selfCheck.map((item) => (
              <details
                key={item.question}
                className="rounded-lg border border-border bg-bg-soft/40 p-3"
              >
                <summary className="cursor-pointer list-none text-xs font-medium text-text">
                  {item.question}
                </summary>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-accent/20 bg-accent/5 p-3">
          <h4 className="module-eyebrow">Grille de réussite</h4>
          <ul className="mt-2 space-y-1">
            {atelier.rubric.map((criterion) => (
              <li key={criterion} className="flex items-start gap-1.5 text-xs text-muted">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{criterion}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </details>
  );
}