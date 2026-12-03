import { DEADLINES, PRESTATIONS, PROPERTY_TYPES, labelOf, type Lead } from './leads';

/**
 * Indicateurs du back-office, calculés en mémoire à partir des demandes.
 *
 * Aucune requête dédiée : le volume (quelques dizaines de demandes par an)
 * tient dans la liste déjà chargée par `listLeads`. Tout est pur, sans accès
 * Firestore, pour rester simple à relire.
 *
 * Limite connue : on ne garde pas l'historique des changements de statut,
 * seulement la date de dernière modification. Les délais affichés sont donc
 * des ordres de grandeur (« sans réponse depuis », « devis envoyé il y a »).
 */

export const PERIODS = [
  { value: 30, label: '30 jours' },
  { value: 90, label: '3 mois' },
  { value: 365, label: '12 mois' },
  { value: 0, label: 'Depuis le début' },
] as const;

export type PeriodDays = (typeof PERIODS)[number]['value'];

const DAY = 24 * 60 * 60 * 1000;

/** Un devis sans nouvelles depuis ce délai est à relancer. */
export const QUOTE_FOLLOW_UP_DAYS = 10;

export function daysSince(iso: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / DAY));
}

function inRange(lead: Lead, from: number, to: number) {
  const time = new Date(lead.createdAt).getTime();
  return time >= from && time < to;
}

export interface Bar {
  key: string;
  label: string;
  value: number;
  /** Précision affichée à côté de la valeur (taux, part…). */
  detail?: string;
}

export interface Insights {
  total: number;
  /** Même durée juste avant, pour la comparaison. `null` sur « depuis le début ». */
  previousTotal: number | null;
  contacted: number;
  quoted: number;
  signed: number;
  lost: number;
  /** Signées parmi les demandes conclues (signées + sans suite). */
  signatureRate: number | null;
  newsletterRate: number | null;
  funnel: Bar[];
  byPrestation: Bar[];
  byProperty: Bar[];
  byCity: Bar[];
  byDeadline: Bar[];
  takeaways: string[];
}

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

function countBy(leads: Lead[], key: (lead: Lead) => string) {
  const counts = new Map<string, Lead[]>();
  for (const lead of leads) {
    const value = key(lead);
    counts.set(value, [...(counts.get(value) ?? []), lead]);
  }
  return [...counts.entries()].sort((a, b) => b[1].length - a[1].length);
}

/** Les communes sont saisies à la main : « LYON », « Lyon » et « lyon » sont la même. */
function normalizeCity(city: string) {
  const clean = city.trim().replace(/\s+/g, ' ').toLowerCase();
  return clean.replace(/(^|[\s-])\p{L}/gu, (match) => match.toUpperCase());
}

export function computeInsights(all: Lead[], period: PeriodDays, now = Date.now()): Insights {
  const from = period ? now - period * DAY : 0;
  const leads = period ? all.filter((lead) => inRange(lead, from, now + DAY)) : all;
  const previousTotal = period
    ? all.filter((lead) => inRange(lead, from - period * DAY, from)).length
    : null;

  const total = leads.length;
  const contacted = leads.filter((lead) => lead.status !== 'nouveau').length;
  const quoted = leads.filter((lead) => lead.status === 'devis' || lead.status === 'gagne').length;
  const signed = leads.filter((lead) => lead.status === 'gagne').length;
  const lost = leads.filter((lead) => lead.status === 'perdu').length;
  const concluded = signed + lost;

  const funnel: Bar[] = [
    { key: 'recues', label: 'Demandes reçues', value: total },
    { key: 'contactees', label: 'Prises en charge', value: contacted, detail: `${pct(contacted, total)} %` },
    { key: 'devis', label: 'Devis envoyés', value: quoted, detail: `${pct(quoted, total)} %` },
    { key: 'signees', label: 'Missions signées', value: signed, detail: `${pct(signed, total)} %` },
  ];

  const prestationGroups = countBy(leads, (lead) => lead.prestation);
  const byPrestation: Bar[] = prestationGroups.map(([value, group]) => {
    const groupSigned = group.filter((lead) => lead.status === 'gagne').length;
    const groupConcluded = groupSigned + group.filter((lead) => lead.status === 'perdu').length;
    return {
      key: value,
      label: labelOf(PRESTATIONS, value),
      value: group.length,
      detail: groupConcluded ? `${groupSigned} signée${groupSigned > 1 ? 's' : ''} / ${groupConcluded} conclue${groupConcluded > 1 ? 's' : ''}` : undefined,
    };
  });

  const toBars = (groups: [string, Lead[]][], label: (value: string) => string): Bar[] =>
    groups.map(([value, group]) => ({
      key: value,
      label: label(value),
      value: group.length,
      detail: `${pct(group.length, total)} %`,
    }));

  const byProperty = toBars(countBy(leads, (lead) => lead.propertyType), (value) =>
    labelOf(PROPERTY_TYPES, value),
  );
  const byCity = toBars(countBy(leads, (lead) => normalizeCity(lead.city)), (value) => value).slice(0, 8);
  // L'échéance garde l'ordre du formulaire (du plus pressé au moins pressé).
  const byDeadline: Bar[] = DEADLINES.map((deadline) => {
    const value = leads.filter((lead) => lead.deadline === deadline.value).length;
    return { key: deadline.value, label: deadline.label, value, detail: `${pct(value, total)} %` };
  });

  return {
    total,
    previousTotal,
    contacted,
    quoted,
    signed,
    lost,
    signatureRate: concluded ? pct(signed, concluded) : null,
    newsletterRate: total ? pct(leads.filter((lead) => lead.newsletter).length, total) : null,
    funnel,
    byPrestation,
    byProperty,
    byCity,
    byDeadline,
    takeaways: takeaways(leads, prestationGroups, byCity, byDeadline),
  };
}

/**
 * Trois ou quatre phrases à retenir, écrites seulement quand les chiffres
 * sont assez nombreux pour dire quelque chose : mieux vaut aucune phrase
 * qu'une conclusion tirée de deux demandes.
 */
function takeaways(
  leads: Lead[],
  prestationGroups: [string, Lead[]][],
  byCity: Bar[],
  byDeadline: Bar[],
): string[] {
  const total = leads.length;
  if (total < 5) return [];
  const lines: string[] = [];

  const [topPrestation, topGroup] = prestationGroups[0] ?? [];
  if (topPrestation && topGroup) {
    lines.push(
      `${labelOf(PRESTATIONS, topPrestation)} est la prestation la plus demandée : ${pct(topGroup.length, total)} % des demandes.`,
    );
  }

  // Meilleure transformation, sur au moins 3 demandes conclues.
  const rates = prestationGroups
    .map(([value, group]) => {
      const won = group.filter((lead) => lead.status === 'gagne').length;
      const done = won + group.filter((lead) => lead.status === 'perdu').length;
      return { value, won, done, rate: done ? won / done : 0 };
    })
    .filter((entry) => entry.done >= 3)
    .sort((a, b) => b.rate - a.rate);
  const best = rates[0];
  const worst = rates[rates.length - 1];
  if (best && worst && rates.length >= 2 && best.rate > worst.rate) {
    lines.push(
      `${labelOf(PRESTATIONS, best.value)} se signe le mieux : ${best.won} mission${best.won > 1 ? 's' : ''} sur ${best.done} demandes conclues.`,
    );
  }

  const urgent = byDeadline.find((bar) => bar.key === 'urgent')?.value ?? 0;
  const informing = byDeadline.find((bar) => bar.key === 'renseignement')?.value ?? 0;
  if (pct(urgent, total) >= 25) {
    lines.push(
      `${pct(urgent, total)} % des demandes sont à traiter sous 15 jours : la rapidité de rappel compte.`,
    );
  } else if (pct(informing, total) >= 40) {
    lines.push(
      `${pct(informing, total)} % des personnes se renseignent sans projet daté : la newsletter permet de garder le contact.`,
    );
  }

  const topCity = byCity[0];
  if (topCity && topCity.value >= 3 && pct(topCity.value, total) >= 15) {
    lines.push(`${topCity.label} concentre ${pct(topCity.value, total)} % des demandes.`);
  }

  return lines;
}

export interface MonthBar {
  key: string;
  label: string;
  /** Libellé complet pour l'infobulle. */
  fullLabel: string;
  value: number;
  signed: number;
}

/** Demandes reçues sur les 12 derniers mois, mois en cours compris. */
export function monthlyVolume(all: Lead[], now = new Date()): MonthBar[] {
  const months: MonthBar[] = [];
  for (let offset = 11; offset >= 0; offset -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - offset + 1, 1);
    const group = all.filter((lead) => inRange(lead, start.getTime(), end.getTime()));
    months.push({
      key: `${start.getFullYear()}-${start.getMonth()}`,
      label: start.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
      fullLabel: start.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
      value: group.length,
      signed: group.filter((lead) => lead.status === 'gagne').length,
    });
  }
  return months;
}

export interface ToDo {
  /** Nouvelles demandes, la plus ancienne d'abord. */
  waiting: Lead[];
  /** Devis envoyés sans nouvelles depuis `QUOTE_FOLLOW_UP_DAYS`. */
  toFollowUp: Lead[];
}

/** Ce qui demande une action, quelle que soit la période choisie. */
export function computeToDo(all: Lead[], now = Date.now()): ToDo {
  const waiting = all
    .filter((lead) => lead.status === 'nouveau')
    .sort((a, b) => {
      // Les urgentes passent devant, puis les plus anciennes.
      const urgency = Number(b.deadline === 'urgent') - Number(a.deadline === 'urgent');
      return urgency || a.createdAt.localeCompare(b.createdAt);
    });
  const toFollowUp = all
    .filter(
      (lead) =>
        lead.status === 'devis' &&
        daysSince(lead.updatedAt ?? lead.createdAt, now) >= QUOTE_FOLLOW_UP_DAYS,
    )
    .sort((a, b) => (a.updatedAt ?? a.createdAt).localeCompare(b.updatedAt ?? b.createdAt));
  return { waiting, toFollowUp };
}
