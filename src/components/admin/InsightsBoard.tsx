'use client';

import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import {
  PERIODS,
  QUOTE_FOLLOW_UP_DAYS,
  computeInsights,
  computeToDo,
  daysSince,
  monthlyVolume,
  type Bar,
  type MonthBar,
  type PeriodDays,
} from '@/lib/insights';
import { PRESTATIONS, labelOf, type Lead } from '@/lib/leads';
import { listLeads } from '@/lib/leads-client';

/**
 * Tableau de bord du gérant.
 *
 * Ordre de lecture voulu : d'abord ce qui attend une action (demandes sans
 * réponse, devis à relancer), puis les chiffres de la période, puis d'où
 * viennent les demandes. Les graphiques sont de simples barres en HTML : une
 * seule série chacun, la couleur du site, pas de bibliothèque à charger.
 */
export function InsightsBoard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [period, setPeriod] = useState<PeriodDays>(90);

  useEffect(() => {
    listLeads()
      .then((list) => {
        setLeads(list);
        setState('ready');
      })
      .catch((error) => {
        console.error('[admin] lecture des demandes impossible', error);
        setState('error');
      });
  }, []);

  const insights = useMemo(() => computeInsights(leads, period), [leads, period]);
  const todo = useMemo(() => computeToDo(leads), [leads]);
  const months = useMemo(() => monthlyVolume(leads), [leads]);

  if (state === 'loading') return <p className="text-ink-400">Calcul des indicateurs…</p>;

  if (state === 'error') {
    return (
      <p className="rounded-md bg-red-50 p-4 text-sm text-red-900">
        Les demandes n’ont pas pu être chargées. Vérifiez votre connexion, puis rechargez la page.
      </p>
    );
  }

  if (leads.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-ink-200 bg-white p-10 text-center text-ink-500">
        Aucune demande pour le moment : les indicateurs apparaîtront dès la première.
      </p>
    );
  }

  const periodLabel = PERIODS.find((item) => item.value === period)?.label.toLowerCase();

  return (
    <div className="space-y-10">
      {/* 1. Ce qui attend une action, indépendamment de la période. */}
      <section aria-labelledby="todo-title">
        <h2 id="todo-title" className="font-display text-lg text-ink-900">
          À faire maintenant
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <ToDoCard
            title="Demandes sans réponse"
            empty="Toutes les demandes ont été prises en charge."
            leads={todo.waiting}
            describe={(lead) => `reçue il y a ${formatDays(daysSince(lead.createdAt))}`}
          />
          <ToDoCard
            title="Devis à relancer"
            hint={`Devis envoyés sans nouvelles depuis plus de ${QUOTE_FOLLOW_UP_DAYS} jours.`}
            empty="Aucun devis en attente depuis longtemps."
            leads={todo.toFollowUp}
            describe={(lead) =>
              `dernière action il y a ${formatDays(daysSince(lead.updatedAt ?? lead.createdAt))}`
            }
          />
        </div>
      </section>

      {/* 2. La période choisie. */}
      <section aria-labelledby="period-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="period-title" className="font-display text-lg text-ink-900">
            Activité sur {periodLabel}
          </h2>
          <nav aria-label="Période" className="flex flex-wrap gap-2">
            {PERIODS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={period === item.value}
                onClick={() => setPeriod(item.value)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  period === item.value
                    ? 'bg-ink-700 text-white'
                    : 'border border-ink-200 bg-white text-ink-700 hover:bg-ink-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label="Demandes reçues"
            value={String(insights.total)}
            footer={<Trend current={insights.total} previous={insights.previousTotal} />}
          />
          <StatTile
            label="Prises en charge"
            value={percent(insights.contacted, insights.total)}
            footer={`${insights.contacted} sur ${insights.total} ne sont plus « nouvelles »`}
          />
          <StatTile
            label="Taux de signature"
            value={insights.signatureRate === null ? '—' : `${insights.signatureRate} %`}
            footer={
              insights.signed + insights.lost
                ? `${insights.signed} signée${plural(insights.signed)}, ${insights.lost} sans suite`
                : 'Aucune demande conclue sur la période'
            }
          />
          <StatTile
            label="Acceptent la newsletter"
            value={insights.newsletterRate === null ? '—' : `${insights.newsletterRate} %`}
            footer="Contacts à garder pour plus tard"
          />
        </div>

        {insights.takeaways.length > 0 && (
          <div className="mt-4 rounded-lg border border-leaf-200 bg-leaf-50 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-leaf-800">
              À retenir
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-ink-800">
              {insights.takeaways.map((line) => (
                <li key={line} className="flex gap-2">
                  <span aria-hidden className="text-leaf-600">
                    •
                  </span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Panel
            title="Parcours des demandes"
            subtitle={`Part des ${insights.total} demandes reçues arrivée à chaque étape.`}
          >
            <BarList bars={insights.funnel} max={insights.total} />
            {insights.lost > 0 && (
              <p className="mt-3 text-xs text-ink-500">
                {insights.lost} demande{plural(insights.lost)} classée{plural(insights.lost)} « sans
                suite ».
              </p>
            )}
          </Panel>
          <Panel
            title="Prestations demandées"
            subtitle="Nombre de demandes, et signatures parmi celles conclues."
          >
            <BarList bars={insights.byPrestation} />
          </Panel>
        </div>
      </section>

      {/* 3. Tendance longue, toujours sur 12 mois pour voir la saisonnalité. */}
      <section aria-labelledby="months-title">
        <Panel
          title="Demandes par mois"
          titleId="months-title"
          subtitle="Les 12 derniers mois, quelle que soit la période choisie."
        >
          <MonthChart months={months} />
        </Panel>
      </section>

      {/* 4. Qui sont les demandeurs. */}
      <section aria-labelledby="who-title">
        <h2 id="who-title" className="font-display text-lg text-ink-900">
          D’où viennent les demandes ({periodLabel})
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Panel title="Type de bien">
            <BarList bars={insights.byProperty} />
          </Panel>
          <Panel title="Échéance du projet">
            <BarList bars={insights.byDeadline} />
          </Panel>
          <Panel title="Communes les plus fréquentes">
            <BarList bars={insights.byCity} />
          </Panel>
        </div>
      </section>
    </div>
  );
}

/* ——— Blocs ——— */

function ToDoCard({
  title,
  hint,
  empty,
  leads,
  describe,
}: {
  title: string;
  hint?: string;
  empty: string;
  leads: Lead[];
  describe: (lead: Lead) => string;
}) {
  const shown = leads.slice(0, 4);
  const hasLeads = leads.length > 0;

  return (
    <div
      className={`rounded-lg border bg-white p-5 ${hasLeads ? 'border-amber-300' : 'border-ink-200'}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold text-ink-900">{title}</h3>
        <span
          className={`font-display text-3xl tabular-nums ${hasLeads ? 'text-ink-900' : 'text-ink-300'}`}
        >
          {leads.length}
        </span>
      </div>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}

      {hasLeads ? (
        <>
          <ul className="mt-4 divide-y divide-ink-100 text-sm">
            {shown.map((lead) => (
              <li key={lead.id} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2">
                <span className="text-ink-800">
                  <span className="font-medium">{lead.name}</span>
                  <span className="text-ink-500"> · {labelOf(PRESTATIONS, lead.prestation)}</span>
                </span>
                <span className="flex items-center gap-1.5 text-xs text-ink-500">
                  {lead.deadline === 'urgent' && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800">
                      <AlertTriangle aria-hidden className="h-3 w-3" />
                      Urgent
                    </span>
                  )}
                  {describe(lead)}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/admin/"
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-leaf-700 hover:text-leaf-800"
          >
            {leads.length > shown.length
              ? `Voir les ${leads.length} demandes`
              : 'Ouvrir les demandes'}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </>
      ) : (
        <p className="mt-4 text-sm text-ink-500">{empty}</p>
      )}
    </div>
  );
}

function StatTile({
  label,
  value,
  footer,
}: {
  label: string;
  value: string;
  footer: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-ink-200 bg-white p-5">
      <p className="text-sm text-ink-500">{label}</p>
      <p className="mt-1 font-display text-3xl tabular-nums text-ink-900">{value}</p>
      <div className="mt-2 text-xs text-ink-500">{footer}</div>
    </div>
  );
}

function Trend({ current, previous }: { current: number; previous: number | null }) {
  if (previous === null) return <>Depuis la mise en ligne</>;
  if (previous === 0) {
    return <>{current ? 'Aucune sur la période précédente' : 'Comme la période précédente'}</>;
  }
  const change = Math.round(((current - previous) / previous) * 100);
  if (change === 0) return <>Stable par rapport à la période précédente</>;
  const up = change > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1">
      <Icon aria-hidden className={`h-3.5 w-3.5 ${up ? 'text-leaf-700' : 'text-ink-500'}`} />
      <span className="font-semibold text-ink-800">
        {up ? '+' : ''}
        {change} %
      </span>
      vs période précédente ({previous})
    </span>
  );
}

function Panel({
  title,
  titleId,
  subtitle,
  children,
}: {
  title: string;
  titleId?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-ink-200 bg-white p-5">
      <h3 id={titleId} className="font-semibold text-ink-900">
        {title}
      </h3>
      {subtitle && <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

/**
 * Barres horizontales triées : libellé, barre, valeur. Chaque ligne porte son
 * chiffre, la couleur ne sert qu'à la longueur.
 */
function BarList({ bars, max }: { bars: Bar[]; max?: number }) {
  const top = max ?? Math.max(0, ...bars.map((bar) => bar.value));
  if (top === 0) return <p className="text-sm text-ink-400">Aucune donnée sur la période.</p>;

  return (
    <ul className="space-y-3">
      {bars.map((bar) => (
        <li key={bar.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-ink-800">{bar.label}</span>
            <span className="shrink-0 tabular-nums">
              <span className="font-semibold text-ink-900">{bar.value}</span>
              {bar.detail && <span className="ml-1.5 text-xs text-ink-500">{bar.detail}</span>}
            </span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-ink-100">
            <div
              className="h-2 rounded-full bg-leaf-600"
              style={{ width: `${(bar.value / top) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Colonnes verticales, une par mois, avec une infobulle au survol ou au clavier. */
function MonthChart({ months }: { months: MonthBar[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(1, ...months.map((month) => month.value));
  const total = months.reduce((sum, month) => sum + month.value, 0);
  const peak = months.reduce((best, month, index) => (month.value > (months[best]?.value ?? 0) ? index : best), 0);

  return (
    <div>
      <p className="text-sm text-ink-600">
        <span className="font-semibold text-ink-900">{total}</span> demande{plural(total)} sur 12
        mois, soit environ <span className="font-semibold text-ink-900">{Math.round(total / 12)}</span>{' '}
        par mois.
      </p>

      <div className="relative mt-6 flex h-44 items-end gap-1.5 border-b border-ink-200 sm:gap-3">
        {months.map((month, index) => {
          const height = (month.value / top) * 100;
          const showLabel = index === active || (active === null && index === peak && month.value > 0);
          return (
            <div
              key={month.key}
              tabIndex={0}
              role="img"
              aria-label={`${month.fullLabel} : ${month.value} demande${plural(month.value)}, ${month.signed} signée${plural(month.signed)}`}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className="group relative flex h-full flex-1 cursor-default items-end justify-center outline-none"
            >
              {showLabel && (
                <span
                  className="absolute z-10 -translate-y-1.5 whitespace-nowrap rounded-md border border-ink-200 bg-white px-2 py-1 text-xs text-ink-700 shadow-sm"
                  style={{ bottom: `${height}%` }}
                >
                  {index === active ? (
                    <>
                      <span className="font-semibold capitalize text-ink-900">{month.fullLabel}</span>
                      <br />
                      {month.value} demande{plural(month.value)} · {month.signed} signée
                      {plural(month.signed)}
                    </>
                  ) : (
                    <span className="font-semibold text-ink-900">{month.value}</span>
                  )}
                </span>
              )}
              <div
                className={`w-full max-w-10 rounded-t ${
                  index === active ? 'bg-leaf-700' : 'bg-leaf-600'
                } group-focus-visible:ring-2 group-focus-visible:ring-leaf-500`}
                style={{ height: month.value ? `${height}%` : 0 }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-1.5 sm:gap-3">
        {months.map((month) => (
          <span key={month.key} className="flex-1 text-center text-xs capitalize text-ink-400">
            {month.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ——— Formatage ——— */

function plural(count: number) {
  return count > 1 ? 's' : '';
}

function percent(part: number, whole: number) {
  return whole ? `${Math.round((part / whole) * 100)} %` : '—';
}

function formatDays(days: number) {
  if (days === 0) return 'moins d’un jour';
  return `${days} jour${plural(days)}`;
}
