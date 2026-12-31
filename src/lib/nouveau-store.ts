'use client';

import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { champsDe, lire, type Objet } from '@/content/nouveau-champs';
import type { ClePage } from '@/content/nouveau-contenu';
import { defauts } from '@/content/nouveau-defauts';

import { markContentChanged } from './content-store';
import { collections, getDb } from './firebase/client';

/** Lecture et enregistrement, par le gérant, du contenu de la nouvelle version. */
const reference = (page: ClePage) => doc(getDb(), collections.settings, `nouveau-${page}`);

export async function lireContenu(page: ClePage): Promise<Objet> {
  const snapshot = await getDoc(reference(page));
  return lire(champsDe(page), snapshot.data()?.contenu, defauts[page]);
}

/** `contenu` est déjà vérifié par `probleme`. En ligne à la prochaine publication. */
export async function enregistrerContenu(page: ClePage, contenu: Objet): Promise<void> {
  await setDoc(reference(page), { contenu, updatedAt: serverTimestamp() });
  await markContentChanged();
}
