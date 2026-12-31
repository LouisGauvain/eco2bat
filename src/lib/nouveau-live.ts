'use client';

import { useSyncExternalStore } from 'react';

import type { ClePage, Contenus } from '@/content/nouveau-contenu';

/**
 * Version en cours de modification d'une page, affichée chez le gérant à la
 * place du HTML publié (`EditeurNouveau`). Chez un visiteur, rien n'est jamais
 * posé ici.
 */
let actuel: Partial<Contenus> = {};
const abonnes = new Set<() => void>();

export function poserContenu(contenu: Partial<Contenus>): void {
  actuel = contenu;
  for (const prevenir of abonnes) prevenir();
}

const abonner = (prevenir: () => void) => {
  abonnes.add(prevenir);
  return () => void abonnes.delete(prevenir);
};

export function useContenu<C extends ClePage>(page: C, publie: Contenus[C]): Contenus[C] {
  const enCours = useSyncExternalStore(
    abonner,
    () => actuel[page],
    () => undefined,
  );
  return (enCours as Contenus[C] | undefined) ?? publie;
}
