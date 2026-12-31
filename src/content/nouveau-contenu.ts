import { adresses, type CleMission } from './nouveau';

/**
 * Contenu modifiable de la nouvelle version. Chaque page est un document
 * `settings/nouveau-<page>`, écrit depuis le site par le gérant et lu au build
 * (`src/lib/nouveau-source.ts`). Sans document, c'est le contenu d'origine
 * (`nouveau-defauts.ts`) qui s'affiche. Les champs proposés au gérant et leurs
 * limites sont décrits dans `nouveau-champs.ts`.
 */

/** Page ou écran vers lequel pointe un lien ; vide : pas de lien. */
export type Cible = '' | 'parler' | keyof typeof adresses;

export const hrefDe = (cible: Cible): string | undefined =>
  cible === '' ? undefined : cible === 'parler' ? '#parler' : adresses[cible];

export type Photo = {
  url: string;
  alt?: string;
  /** Point de la photo à garder visible quand elle est recadrée (object-position). */
  cadrage?: string;
  /** Photo retournée, pour laisser la place au texte à gauche. */
  miroir?: boolean;
};

export type Seo = { titre: string; description: string };
export type Bloc = { titre: string; texte: string; lien: { page: Cible; texte: string } };
export type Vignette = { page: Cible; photo: Photo; titre: string; texte: string };

/** Sections ajoutées par le gérant, à partir de modèles. */
export type Section =
  | { type: 'photoTexte'; photo: Photo; cote: 'gauche' | 'droite'; titre: string; textes: string[] }
  | { type: 'textes'; titre: string; blocs: Bloc[] }
  | { type: 'questions'; titre: string; liste: { question: string; reponse: string }[] }
  | { type: 'photo'; photo: Photo; legende: string }
  | { type: 'vignettes'; titre: string; liste: Vignette[] };

export type ContenuMission = {
  seo: Seo;
  tete: { photo: Photo; titre: string; chapeau: string; bouton: string };
  etapes: { titre: string; liste: { titre: string; texte: string; photo: Photo }[] };
  focus: { photo: Photo; titre: string; textes: string[] };
  /** Sans bloc, la partie ne s'affiche pas ; de même pour `zone` et `sources`. */
  limites: { titre: string; blocs: Bloc[] };
  zone: { titre: string; blocs: Bloc[] };
  liens: { titre: string; liste: Vignette[] };
  sources: { titre: string; note: string; liste: { href: string; titre: string; texte: string }[] };
  sections: Section[];
};

type Scene = { titre: string; texte: string };

export type ContenuAccueil = {
  seo: Seo;
  /** Textes affichés sur la maison ; ses photos et ses points sont calés au pixel (`animations/visite.js`). */
  maison: {
    depart: Scene & { bouton: string };
    chaleur: Scene;
    toiture: Scene;
    interieur: Scene;
    porte: Scene;
  };
  besoin: {
    titre: string;
    /** Une bande par page. `reponse` : phrase affichée quand la demande y mène ; `exemple` : demande toute prête. */
    liste: { page: keyof typeof adresses; titre: string; texte: string; photo: Photo; reponse: string; exemple: string }[];
  };
  sections: Section[];
};

export type ContenuQui = {
  seo: Seo;
  tete: { photo: Photo; portrait: Photo; titre: string; nom: string; fonction: string };
  questions: { liste: { question: string; reponse: string }[] };
  pros: { titre: string; liste: { nom: string; texte: string; photo: Photo; pages: CleMission[] }[] };
  /** `id` : clé du parc dans `parcs.json`, qui porte son nom et son contour. */
  parcs: { titre: string; texte: string; liste: { id: string; logo: Photo }[] };
  partenaires: { titre: string; liste: { nom: string; href: string; logo: Photo; taille: 'petit' | 'moyen' | 'grand' }[] };
  sections: Section[];
};

/** Dernier écran, identique sur toutes les pages. */
export type ContenuCommun = {
  fin: { photo: Photo; titre: string; nom: string; texte: string; bouton: string };
};

export type Contenus = { accueil: ContenuAccueil; quiSommesNous: ContenuQui; commun: ContenuCommun } & Record<
  CleMission,
  ContenuMission
>;
export type ClePage = keyof Contenus;

/** Contour d'un parc, au repère de `/nouveau/france.webp`. `nat` : 1 pour un parc national. */
export type Parc = { n: string; nat: number; x: number; y: number; d: string };
