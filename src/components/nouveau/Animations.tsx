'use client';

import { useEffect } from 'react';

/**
 * Branche les animations sur la page déjà affichée. Elles manipulent le DOM
 * directement : les liens entre pages sont donc de vrais chargements (`<a>`),
 * et chaque page ne les démarre qu'une fois.
 */
export function Animations({ page }: { page: 'accueil' | 'qui-sommes-nous' | 'mission' | 'simple' }) {
  useEffect(() => {
    const racine = document.querySelector<HTMLElement>('.nv');
    if (!racine || racine.dataset.anime) return;
    racine.dataset.anime = page;
    if (page === 'accueil') void import('./animations/accueil').then((m) => m.accueil());
    else if (page === 'qui-sommes-nous')
      void import('./animations/qui-sommes-nous').then((m) => m.quiSommesNous());
    else if (page === 'simple') void import('./animations/commun').then((m) => m.commun());
    else void import('./animations/mission').then((m) => m.mission());
  }, [page]);

  return null;
}
