/**
 * Nouvelle version du site, publiée à part sous `/nouveau/` : le site actuel
 * n'en dépend pas. Les adresses reprennent celles des pages actuelles, ce qui
 * permettra de basculer sans redirection.
 */
const racine = '/nouveau/';
export const adresses = {
  accueil: racine,
  quiSommesNous: `${racine}qui-sommes-nous/`,
  renovation: `${racine}renovation-energetique/`,
  dpe: `${racine}dpe/`,
  audit: `${racine}audit-energetique/`,
  mesures: `${racine}mesure-physique-du-batiment/`,
  rt2012: `${racine}controles-rt2012/`,
  eauEnergie: `${racine}amo-economies-eau-energie/`,
  contact: `${racine}contact/`,
} as const;

/** Pages légales : leurs textes sont dans `src/content/pages/legal.ts`. */
export const pagesLegales = [
  { label: 'Mentions légales', href: `${racine}mentions-legales/` },
  { label: 'Politique de confidentialité', href: `${racine}politique-de-confidentialite/` },
] as const;

export type CleMission = Exclude<keyof typeof adresses, 'accueil' | 'quiSommesNous' | 'contact'>;

/** Dernier segment de l'adresse d'une mission. */
export const segmentDe = (cle: CleMission) => adresses[cle].slice(racine.length, -1);

/** Menu : mot court (barre), intitulé du menu mobile, à qui sert la mission (menu du téléphone), intitulé du pied de page. */
export const menu: { cle: CleMission; court: string; mobile: string; pour: string; long: string }[] = [
  {
    cle: 'renovation',
    court: 'Rénovation',
    mobile: 'Rénovation énergétique',
    pour: 'Avant des travaux',
    long: 'Rénovation énergétique',
  },
  {
    cle: 'dpe',
    court: 'DPE',
    mobile: 'DPE',
    pour: 'Pour vendre ou louer',
    long: 'Diagnostic de Performance Énergétique',
  },
  {
    cle: 'audit',
    court: 'Audit',
    mobile: 'Audit énergétique',
    pour: 'Maison classée E, F ou G',
    long: 'Audit énergétique logement',
  },
  {
    cle: 'mesures',
    court: 'Mesures',
    mobile: 'Mesures physiques',
    pour: 'Fuites d’air, humidité',
    long: 'Mesures physiques du bâtiment',
  },
  {
    cle: 'rt2012',
    court: 'RT2012',
    mobile: 'Contrôles RT2012',
    pour: 'Construction neuve',
    long: 'Contrôles RT2012 fin de chantier',
  },
  {
    cle: 'eauEnergie',
    court: 'Eau et énergie',
    mobile: 'Eau et énergie',
    pour: 'Collectivités et tourisme',
    long: 'AMO économies d’eau et d’énergie',
  },
];
