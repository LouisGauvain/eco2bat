import { doc, getDoc } from 'firebase/firestore/lite';

import { champsDe, lire, probleme } from '@/content/nouveau-champs';
import type { ClePage, ContenuCommun, Contenus, Parc } from '@/content/nouveau-contenu';
import { defauts } from '@/content/nouveau-defauts';
import catalogue from '@/content/parcs.json';

import { getBuildDb } from './pages-source';

/**
 * Contenu de la nouvelle version, lu au build comme les pages du site actuel :
 * un document invalide arrête la publication.
 */
async function charger<C extends ClePage>(page: C): Promise<Contenus[C]> {
  // Sans projet Firebase, `pages-source` arrête déjà un build d'intégration continue.
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) return defauts[page];
  const snapshot = await getDoc(doc(getBuildDb(), 'settings', `nouveau-${page}`));
  if (!snapshot.exists()) return defauts[page];
  const contenu = lire(champsDe(page), snapshot.data().contenu, defauts[page]);
  const erreur = probleme(champsDe(page), contenu);
  if (erreur) throw new Error(`[nouveau] page « ${page} » invalide — ${erreur}`);
  return contenu as unknown as Contenus[C];
}

const cache = new Map<ClePage, Promise<unknown>>();

export function contenuPublie<C extends ClePage>(page: C): Promise<Contenus[C]> {
  // En développement, un enregistrement se voit en rechargeant la page.
  if (process.env.NODE_ENV === 'development') return charger(page);
  if (!cache.has(page)) cache.set(page, charger(page));
  return cache.get(page) as Promise<Contenus[C]>;
}

export const communPublie = (): Promise<ContenuCommun> => contenuPublie('commun');

/** Contours des seuls parcs affichés : le catalogue complet pèse 150 Ko. */
export function contoursDe(ids: string[]): Record<string, Parc> {
  const parcs: Record<string, Parc> = catalogue;
  return Object.fromEntries(ids.flatMap((id) => (parcs[id] ? [[id, parcs[id]]] : [])));
}
