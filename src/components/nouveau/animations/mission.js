import { commun } from './commun';
import { held } from './section-figee';

/** Pages de mission : les étapes s'ouvrent au défilement. Elles sont relues à chaque fois : le gérant peut en ajouter. */
export function mission() {
  commun();
  // le défilement passe d'une étape à l'autre, un clic y va directement
  const etapes = () => [...document.querySelectorAll('#pas li')];
  let cur = -1,
    nombre = 0;
  const go = (k) => {
    const li = etapes();
    if (k === cur && li.length === nombre) return;
    cur = k;
    nombre = li.length;
    li.forEach((l, i) => {
      l.classList.toggle('on', i === k);
      l.querySelector('button').setAttribute('aria-expanded', i === k);
    });
    document.querySelectorAll('#vues img').forEach((m, i) => m.classList.toggle('on', i <= k));
  };
  go(0);
  // la section avance de 0 à 1, quel que soit le nombre d'étapes
  const jump = held(document.getElementById('etapes'), 1, (p) => go(Math.floor(p * etapes().length)));
  document.getElementById('pas').addEventListener('click', (e) => {
    const l = e.target.closest('h3 button')?.closest('li');
    if (!l) return;
    const li = etapes(),
      k = li.indexOf(l);
    if (!jump((k + 0.4) / li.length)) go(k);
  });
}
