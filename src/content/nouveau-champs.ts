import { menu } from './nouveau';
import type { ClePage } from './nouveau-contenu';

/**
 * Ce que le gérant peut modifier, page par page. La même description sert au
 * formulaire (`EditeurNouveau`), à la vérification avant l'enregistrement et à
 * la relecture au build : une limite se change ici, à un seul endroit.
 */

export type Objet = Record<string, unknown>;
type Base = { cle: string; label: string; aide?: string };
export type Champ =
  | (Base & { genre: 'texte'; max: number; long?: boolean; facultatif?: boolean })
  /** Paragraphes, séparés par une ligne vide dans le formulaire. */
  | (Base & { genre: 'textes'; max: number })
  /** Adresse d'un site extérieur. */
  | (Base & { genre: 'adresse'; facultatif?: boolean })
  | (Base & { genre: 'choix'; options: { value: string; label: string }[] })
  | (Base & { genre: 'pages' })
  | (Base & { genre: 'parc' })
  | (Base & { genre: 'photo'; facultatif?: boolean; alt?: boolean; sansCadrage?: boolean })
  /** `ancre` : l'endroit de la page à montrer quand on ouvre ce groupe. */
  | (Base & { genre: 'groupe'; champs: Champ[]; ancre?: string })
  | (Base & {
      genre: 'liste';
      /** « une étape » : bouton d'ajout et messages. */
      element: string;
      /** Champ qui donne son nom à chaque élément. */
      nom: string;
      champs: Champ[];
      nouveau: Objet;
      min: number;
      max: number;
    })
  /** Liste dont chaque élément suit l'un des modèles. */
  | (Base & { genre: 'sections'; max: number });

const texte = (cle: string, label: string, max: number, plus: Partial<Champ> = {}) =>
  ({ genre: 'texte', cle, label, max, ...plus }) as Champ;
const long = (cle: string, label: string, max: number, plus: Partial<Champ> = {}) =>
  texte(cle, label, max, { long: true, ...plus } as Partial<Champ>);
const photo = (label = 'Photo', plus: Partial<Champ> = {}) =>
  ({ genre: 'photo', cle: 'photo', label, ...plus }) as Champ;

const sansPhoto = { url: '' };
const pages = [
  ...menu.map(({ cle, mobile }) => ({ value: cle as string, label: mobile })),
  { value: 'quiSommesNous', label: 'Qui sommes-nous' },
  { value: 'contact', label: 'Contact' },
  { value: 'parler', label: 'Dernier écran (téléphone)' },
];
const cible: Champ = {
  genre: 'choix',
  cle: 'page',
  label: 'Lien vers',
  options: [{ value: '', label: 'Aucun lien' }, ...pages],
};

const blocs = (min: number): Champ => ({
  genre: 'liste',
  cle: 'blocs',
  label: 'Paragraphes',
  element: 'un paragraphe',
  nom: 'titre',
  min,
  max: 8,
  nouveau: { titre: '', texte: '', lien: { page: '', texte: '' } },
  champs: [
    texte('titre', 'Titre', 120),
    long('texte', 'Texte', 900),
    {
      genre: 'groupe',
      cle: 'lien',
      label: 'Lien à la fin du texte',
      champs: [cible, texte('texte', 'Mots du lien', 80, { facultatif: true } as Partial<Champ>)],
    },
  ],
});

const questions = (max: number): Champ => ({
  genre: 'liste',
  cle: 'liste',
  label: 'Questions',
  element: 'une question',
  nom: 'question',
  min: 1,
  max,
  nouveau: { question: '', reponse: '' },
  champs: [texte('question', 'Question', 160), long('reponse', 'Réponse', 700)],
});

const vignettes: Champ = {
  genre: 'liste',
  cle: 'liste',
  label: 'Vignettes',
  element: 'une vignette',
  nom: 'titre',
  min: 2,
  max: 4,
  nouveau: { page: '', photo: sansPhoto, titre: '', texte: '' },
  champs: [photo(), texte('titre', 'Titre', 60), long('texte', 'Texte', 220), cible],
};

const vide = { titre: '', texte: '', lien: { page: '', texte: '' } };
const vignetteVide = { page: '', photo: sansPhoto, titre: '', texte: '' };

/** Modèles proposés par « Ajouter une section » ; rendus par `components/nouveau/Sections.tsx`. */
export const modeles: { type: string; label: string; aide: string; champs: Champ[]; nouveau: Objet }[] = [
  {
    type: 'photoTexte',
    label: 'Photo et texte',
    aide: 'Une grande photo, et le texte à côté sur fond sombre.',
    nouveau: { type: 'photoTexte', photo: sansPhoto, cote: 'gauche', titre: '', textes: [''] },
    champs: [
      photo(),
      {
        genre: 'choix',
        cle: 'cote',
        label: 'Photo',
        options: [
          { value: 'gauche', label: 'À gauche' },
          { value: 'droite', label: 'À droite' },
        ],
      },
      texte('titre', 'Titre', 100),
      { genre: 'textes', cle: 'textes', label: 'Texte', max: 900 },
    ],
  },
  {
    type: 'textes',
    label: 'Textes',
    aide: 'Un titre à gauche, un ou plusieurs paragraphes à droite.',
    nouveau: { type: 'textes', titre: '', blocs: [vide] },
    champs: [texte('titre', 'Titre', 100), blocs(1)],
  },
  {
    type: 'questions',
    label: 'Questions et réponses',
    aide: 'Des questions qui s’ouvrent au clic.',
    nouveau: { type: 'questions', titre: 'Questions fréquentes', liste: [{ question: '', reponse: '' }] },
    champs: [texte('titre', 'Titre', 100), questions(12)],
  },
  {
    type: 'photo',
    label: 'Grande photo',
    aide: 'Une photo sur toute la largeur, avec une légende si besoin.',
    nouveau: { type: 'photo', photo: sansPhoto, legende: '' },
    champs: [
      photo('Photo', { alt: true } as Partial<Champ>),
      texte('legende', 'Légende', 160, { facultatif: true } as Partial<Champ>),
    ],
  },
  {
    type: 'vignettes',
    label: 'Vignettes',
    aide: 'Deux à quatre photos côte à côte, avec un titre et un texte.',
    nouveau: { type: 'vignettes', titre: '', liste: [vignetteVide, vignetteVide, vignetteVide] },
    champs: [texte('titre', 'Titre', 100), vignettes],
  },
];

export const modeleDe = (section: Objet) => modeles.find(({ type }) => type === section.type);

const sections: Champ = {
  genre: 'sections',
  cle: 'sections',
  label: 'Sections ajoutées',
  aide: 'Elles s’affichent à la fin de la page, juste avant le dernier écran.',
  max: 10,
};

const seo: Champ = {
  genre: 'groupe',
  cle: 'seo',
  label: 'Référencement Google',
  champs: [
    texte('titre', 'Titre dans Google', 60, { aide: '« | ECO2BAT » est ajouté à la fin.' }),
    long('description', 'Description dans Google', 170),
  ],
};

const scene = (cle: string, label: string, plus: Champ[] = []): Champ => ({
  genre: 'groupe',
  cle,
  label,
  champs: [texte('titre', 'Titre', 60), long('texte', 'Texte', 190), ...plus],
});

const accueil: Champ[] = [
  {
    genre: 'groupe',
    cle: 'maison',
    label: 'La maison',
    aide: 'Les photos de la maison ne se changent pas : la caméra thermique est réglée dessus au pixel près.',
    ancre: '#view',
    champs: [
      scene('depart', 'À l’arrivée', [texte('bouton', 'Bouton', 30)]),
      scene('chaleur', 'Point « Fenêtres »'),
      scene('toiture', 'Point « Toiture »'),
      scene('interieur', 'Point « Intérieur »'),
      scene('porte', 'Point « Porte d’entrée »'),
    ],
  },
  {
    genre: 'groupe',
    cle: 'besoin',
    label: 'De quoi avez-vous besoin ?',
    ancre: '#besoin',
    champs: [
      long('titre', 'Titre', 60),
      {
        genre: 'liste',
        cle: 'liste',
        label: 'Bandes',
        aide: 'Une bande par page du site.',
        element: 'une bande',
        nom: 'titre',
        min: 7,
        max: 7,
        nouveau: {},
        champs: [
          photo(),
          texte('titre', 'Titre', 40),
          long('texte', 'Situation du visiteur', 110),
          texte('exemple', 'Bouton « situation »', 40, {
            facultatif: true,
            aide: 'Vide : pas de bouton.',
          } as Partial<Champ>),
          long('reponse', 'Réponse affichée', 140),
        ],
      },
    ],
  },
  sections,
  seo,
];

const mission: Champ[] = [
  {
    genre: 'groupe',
    cle: 'tete',
    label: 'Haut de page',
    ancre: '.tete',
    champs: [
      photo('Photo', { alt: true } as Partial<Champ>),
      texte('titre', 'Titre', 60),
      long('chapeau', 'Texte', 280),
      texte('bouton', 'Bouton', 30),
    ],
  },
  {
    genre: 'groupe',
    cle: 'etapes',
    label: 'Étapes',
    ancre: '#etapes',
    champs: [
      texte('titre', 'Titre', 80),
      {
        genre: 'liste',
        cle: 'liste',
        label: 'Étapes',
        element: 'une étape',
        nom: 'titre',
        min: 2,
        max: 5,
        nouveau: { titre: '', texte: '', photo: sansPhoto },
        champs: [photo(), texte('titre', 'Titre', 40), long('texte', 'Texte', 170)],
      },
    ],
  },
  {
    genre: 'groupe',
    cle: 'focus',
    label: 'Photo et texte',
    ancre: '.imm',
    champs: [
      photo(),
      texte('titre', 'Titre', 100),
      { genre: 'textes', cle: 'textes', label: 'Texte', max: 900 },
    ],
  },
  {
    genre: 'groupe',
    cle: 'limites',
    label: 'Précisions',
    aide: 'Sans paragraphe, cette partie ne s’affiche pas.',
    ancre: '#limites',
    champs: [texte('titre', 'Titre', 80, { facultatif: true } as Partial<Champ>), blocs(0)],
  },
  {
    genre: 'groupe',
    cle: 'zone',
    label: 'Où nous intervenons',
    aide: 'Sans paragraphe, cette partie ne s’affiche pas.',
    ancre: '#zone',
    champs: [texte('titre', 'Titre', 80, { facultatif: true } as Partial<Champ>), blocs(0)],
  },
  {
    genre: 'groupe',
    cle: 'liens',
    label: 'Liens vers d’autres pages',
    ancre: '#liens',
    champs: [texte('titre', 'Titre', 80), vignettes],
  },
  {
    genre: 'groupe',
    cle: 'sources',
    label: 'Sites de référence',
    aide: 'Sans lien, cette partie ne s’affiche pas.',
    ancre: '#sources',
    champs: [
      texte('titre', 'Titre', 80, { facultatif: true } as Partial<Champ>),
      long('note', 'Texte', 500, { facultatif: true } as Partial<Champ>),
      {
        genre: 'liste',
        cle: 'liste',
        label: 'Liens',
        element: 'un lien',
        nom: 'titre',
        min: 0,
        max: 10,
        nouveau: { href: '', titre: '', texte: '' },
        champs: [
          texte('titre', 'Titre', 80),
          { genre: 'adresse', cle: 'href', label: 'Adresse du site' },
          long('texte', 'Texte', 160),
        ],
      },
    ],
  },
  sections,
  seo,
];

const quiSommesNous: Champ[] = [
  {
    genre: 'groupe',
    cle: 'tete',
    label: 'Présentation',
    ancre: '#py',
    champs: [
      photo('Photo', { alt: true } as Partial<Champ>),
      { genre: 'photo', cle: 'portrait', label: 'Petit portrait rond (sur téléphone)' },
      texte('titre', 'Titre', 90),
      texte('nom', 'Nom', 60),
      texte('fonction', 'Fonction', 100),
    ],
  },
  { genre: 'groupe', cle: 'questions', label: 'Questions', ancre: '#qs', champs: [questions(6)] },
  {
    genre: 'groupe',
    cle: 'pros',
    label: 'Professionnels',
    ancre: '#pros',
    champs: [
      texte('titre', 'Titre', 80),
      {
        genre: 'liste',
        cle: 'liste',
        label: 'Clients',
        element: 'un type de client',
        nom: 'nom',
        min: 2,
        max: 8,
        nouveau: { nom: '', texte: '', photo: sansPhoto, pages: [] },
        champs: [
          photo(),
          texte('nom', 'Nom', 40),
          long('texte', 'Texte', 170),
          { genre: 'pages', cle: 'pages', label: 'Missions concernées' },
        ],
      },
    ],
  },
  {
    genre: 'groupe',
    cle: 'parcs',
    label: 'Carte des parcs',
    ancre: '#terr',
    champs: [
      texte('titre', 'Titre', 80, { aide: 'Pensez à corriger le nombre de parcs si vous en ajoutez ou en retirez.' }),
      long('texte', 'Texte', 220),
      {
        genre: 'liste',
        cle: 'liste',
        label: 'Parcs',
        element: 'un parc',
        nom: 'id',
        min: 1,
        max: 36,
        nouveau: { id: '', logo: sansPhoto },
        champs: [
          {
            genre: 'parc',
            cle: 'id',
            label: 'Parc',
            aide: 'Il se place tout seul sur la carte.',
          },
          {
            genre: 'photo',
            cle: 'logo',
            label: 'Logo',
            aide: 'Sans logo, le nom du parc s’affiche.',
            facultatif: true,
            sansCadrage: true,
          },
        ],
      },
    ],
  },
  {
    genre: 'groupe',
    cle: 'partenaires',
    label: 'Partenaires',
    aide: 'Sans partenaire, cette partie ne s’affiche pas.',
    ancre: '#partenaires',
    champs: [
      texte('titre', 'Titre', 60),
      {
        genre: 'liste',
        cle: 'liste',
        label: 'Partenaires',
        element: 'un partenaire',
        nom: 'nom',
        min: 0,
        max: 12,
        nouveau: { nom: '', href: '', logo: sansPhoto, taille: 'moyen' },
        champs: [
          texte('nom', 'Nom', 60),
          {
            genre: 'photo',
            cle: 'logo',
            label: 'Logo',
            aide: 'Sans logo, le nom s’affiche.',
            facultatif: true,
            sansCadrage: true,
          },
          {
            genre: 'choix',
            cle: 'taille',
            label: 'Taille du logo',
            options: [
              { value: 'petit', label: 'Petit' },
              { value: 'moyen', label: 'Moyen' },
              { value: 'grand', label: 'Grand' },
            ],
          },
          { genre: 'adresse', cle: 'href', label: 'Adresse du site', facultatif: true },
        ],
      },
    ],
  },
  sections,
  seo,
];

const commun: Champ[] = [
  {
    genre: 'groupe',
    cle: 'fin',
    label: 'Dernier écran',
    aide: 'Le même sur toutes les pages : une modification ici les change toutes.',
    ancre: '#parler',
    champs: [
      photo(),
      texte('titre', 'Titre', 50),
      texte('nom', 'Nom', 60),
      long('texte', 'Texte', 180),
      texte('bouton', 'Bouton', 40),
    ],
  },
];

export const champsDe = (page: ClePage): Champ[] =>
  page === 'accueil' ? accueil : page === 'quiSommesNous' ? quiSommesNous : page === 'commun' ? commun : mission;

// ─── Relecture ───────────────────────────────────────────────────────────────

/** Apostrophes et espaces insécables : le gérant tape au clavier, la page reste bien composée. */
const typo = (s: string) =>
  s
    .replace(/'/g, '’')
    .replace(/ ([?!:;»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0');

const chaine = (v: unknown) => (typeof v === 'string' ? v : '');
const objet = (v: unknown): Objet => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Objet) : {});
const liste = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/**
 * Remet une valeur enregistrée dans la forme attendue par les pages : champs
 * inconnus écartés, champs manquants repris de `defaut` (cas d'un champ ajouté
 * au site après l'enregistrement).
 */
export function lire(champs: Champ[], valeur: unknown, defaut: unknown = {}): Objet {
  const v = objet(valeur);
  const d = objet(defaut);
  const r: Objet = {};
  for (const champ of champs) {
    const x = v[champ.cle] ?? d[champ.cle];
    switch (champ.genre) {
      case 'groupe':
        r[champ.cle] = lire(champ.champs, v[champ.cle], d[champ.cle]);
        break;
      case 'liste':
        r[champ.cle] = liste(x).map((item, i) => {
          const lu = lire(champ.champs, item, champ.nouveau);
          // bandes de l'accueil : la page visée n'est pas un champ, mais suit l'élément
          const page = objet(liste(d[champ.cle])[i]).page;
          return champ.min === champ.max && page ? { ...lu, page } : lu;
        });
        break;
      case 'sections':
        r[champ.cle] = liste(x).flatMap((item) => {
          const modele = modeleDe(objet(item));
          return modele ? [{ ...lire(modele.champs, item, modele.nouveau), type: modele.type }] : [];
        });
        break;
      case 'textes':
        r[champ.cle] = liste(x)
          .map((p) => typo(chaine(p)))
          .filter((p) => p.trim());
        break;
      case 'pages':
        r[champ.cle] = liste(x).filter((p) => menu.some(({ cle }) => cle === p));
        break;
      case 'photo': {
        const { url, alt, cadrage, miroir } = objet(x);
        r[champ.cle] = {
          url: chaine(url),
          ...(alt ? { alt: chaine(alt) } : {}),
          ...(cadrage ? { cadrage: chaine(cadrage) } : {}),
          ...(miroir === true ? { miroir: true } : {}),
        };
        break;
      }
      case 'texte':
        r[champ.cle] = typo(chaine(x));
        break;
      default:
        r[champ.cle] = chaine(x);
    }
  }
  return r;
}

/** Premier problème trouvé, écrit pour le gérant ; `null` si tout est bon. */
export function probleme(champs: Champ[], valeur: Objet, chemin = ''): string | null {
  for (const champ of champs) {
    const x = valeur[champ.cle];
    const ou = `${chemin}${champ.label}`;
    const vide = !chaine(x).trim();
    let p: string | null = null;
    switch (champ.genre) {
      case 'groupe':
        p = probleme(champ.champs, objet(x), `${ou} › `);
        break;
      case 'liste':
      case 'sections': {
        const items = liste(x);
        if (champ.genre === 'liste' && items.length < champ.min) p = `${ou} : il en faut au moins ${champ.min}.`;
        else if (items.length > champ.max) p = `${ou} : ${champ.max} au maximum.`;
        else
          for (const [i, item] of items.entries()) {
            const suite = champ.genre === 'liste' ? champ.champs : (modeleDe(objet(item))?.champs ?? []);
            p = probleme(suite, objet(item), `${ou} n° ${i + 1} › `);
            if (p) break;
          }
        break;
      }
      case 'texte':
        if (vide && !champ.facultatif) p = `${ou} : à remplir.`;
        else if (chaine(x).length > champ.max) p = `${ou} : ${champ.max} caractères au maximum.`;
        break;
      case 'textes': {
        const paragraphes = liste(x).map(chaine);
        if (!paragraphes.some((t) => t.trim())) p = `${ou} : à remplir.`;
        else if (paragraphes.join('').length > champ.max) p = `${ou} : ${champ.max} caractères au maximum.`;
        break;
      }
      case 'adresse':
        if (vide ? !champ.facultatif : !/^https?:\/\/[^\s/]+\.\S+$/.test(chaine(x)))
          p = `${ou} : une adresse qui commence par https:// est attendue.`;
        break;
      case 'choix':
        if (!champ.options.some(({ value }) => value === x)) p = `${ou} : à choisir.`;
        break;
      case 'parc':
        if (vide) p = `${ou} : à choisir.`;
        break;
      case 'photo': {
        const url = chaine(objet(x).url);
        if (!url ? !champ.facultatif : !/^(\/|https:\/\/)/.test(url)) p = `${ou} : à ajouter.`;
        break;
      }
    }
    if (p) return p;
  }
  return null;
}
