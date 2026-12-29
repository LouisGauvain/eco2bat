import { commun } from './commun';
import { held } from './section-figee';

/** Pages de mission : les étapes s'ouvrent au défilement. */
export function mission() {
  commun(); // les quatre étapes : le défilement passe de l'une à l'autre, un clic y va directement
  const li = [...document.querySelectorAll('#pas li')],
    im = [...document.querySelectorAll('#vues img')];
  let cur = -1;
  const go = (k) => {
    if (k === cur) return;
    cur = k;
    li.forEach((l, i) => {
      l.classList.toggle('on', i === k);
      l.querySelector('button').setAttribute('aria-expanded', i === k);
    });
    im.forEach((m, i) => m.classList.toggle('on', i <= k));
  };
  go(0);
  const jump = held(document.getElementById('etapes'), li.length, (p) => go(Math.floor(p)));
  li.forEach((l, k) => {
    l.querySelector('button').onclick = () => {
      if (!jump(k + 0.4)) go(k);
    };
  });
}
