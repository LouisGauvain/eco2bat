import { commun } from './commun';

/** « Qui sommes-nous » : questions et carte des parcs. Les éléments sont relus à chaque fois : le gérant peut en ajouter. */
export function quiSommesNous() {
  commun();
  const $ = (i) => document.getElementById(i);
  // questions : un clic ouvre la réponse et referme la précédente, un second clic la referme
  const qs = $('qs');
  let open = 0;
  const ask = (k) => {
    open = k;
    qs.querySelectorAll(':scope > div').forEach((q, n) => {
      q.classList.toggle('on', n === k);
      q.querySelector('button').setAttribute('aria-expanded', n === k);
    });
  };
  ask(0);
  qs.addEventListener('click', (e) => {
    const q = e.target.closest('h2 button')?.closest('#qs > div');
    if (!q) return;
    const k = [...qs.children].indexOf(q);
    ask(open === k ? -1 : k);
  });

  const svg = $('shapes'),
    names = $('names'),
    map = $('map'),
    geo = $('geo'),
    { width, height } = svg.viewBox.baseVal;
  const pick = (i) =>
    document.querySelectorAll('#terr [data-i]').forEach((x) => x.classList.toggle('on', x.dataset.i === i));
  const over = (e) => {
    const x = e.target.closest('[data-i]');
    if (x) pick(x.dataset.i);
  };
  for (const el of [svg, $('logos')])
    for (const ev of ['pointerover', 'focusin', 'click']) el.addEventListener(ev, over);
  // cadre rapproché : le Sud, agrandi s'il le faut pour montrer tous les parcs
  const SUD = [1235, 1665, 2375, 2345];
  let B = SUD;
  const cadrer = () => {
    const b = svg.getBBox(),
      m = 30;
    B = [...SUD];
    // 10 : un contour qui dépasse à peine ne change pas le cadre
    if (b.x < SUD[0] - 10) B[0] = b.x - m;
    if (b.y < SUD[1] - 10) B[1] = b.y - m;
    if (b.x + b.width > SUD[2] + 10) B[2] = b.x + b.width + m;
    if (b.y + b.height > SUD[3] + 10) B[3] = b.y + b.height + m;
    // vue de trop loin, la carte ne garde que le nom du parc choisi
    map.classList.toggle('loin', B[3] - B[1] > 1.3 * (SUD[3] - SUD[1]));
  };
  let near = false;
  const place = () => {
    const w = map.clientWidth,
      h = map.clientHeight,
      wide = innerWidth > 860,
      l = wide ? w * 0.1 : 0,
      k = Math.min((w - l) / (B[2] - B[0]), (h * (wide ? 0.92 : 1)) / (B[3] - B[1]));
    const x = l + (w - l - (B[2] - B[0]) * k) / 2 - B[0] * k,
      y = (h * (wide ? 0.96 : 1) - (B[3] - B[1]) * k) / 2 - B[1] * k;
    geo.style.width = width * k + 'px';
    geo.style.height = height * k + 'px';
    const s = Math.min((w * 0.94) / (width * k), (h * 0.88) / (height * k));
    geo.style.transform = near
      ? `translate(${x}px,${y}px)`
      : `translate(${(w - width * k * s) / 2 + (wide ? w * 0.04 : 0)}px,${h * 0.04}px) scale(${s})`;
    map.classList.toggle('wide', !near);
    $('all').textContent = near
      ? 'Voir toute la France'
      : B.every((v, i) => v === SUD[i])
        ? 'Revenir au Sud'
        : 'Revenir aux parcs';
    [...names.children].forEach((n) => {
      const hw = n.offsetWidth / 2 + 6;
      n.style.left = Math.min(w - (hw > 6 ? hw : 0), Math.max(wide ? 0 : hw, x + n.dataset.x * k)) + 'px';
      n.style.top = y + n.dataset.y * k + 'px';
    });
  };
  $('all').onclick = () => {
    near = !near;
    place();
  };
  new IntersectionObserver(
    (e, o) => {
      if (e.some((x) => x.isIntersecting)) {
        o.disconnect();
        setTimeout(() => {
          near = true;
          place();
        }, 700);
      }
    },
    { threshold: 0.55 },
  ).observe(map);
  addEventListener('resize', place);
  const refaire = () => {
    cadrer();
    place();
  };
  new MutationObserver(refaire).observe(names, { childList: true });
  refaire();
  pick(svg.querySelector('[data-i="bau"]') ? 'bau' : svg.querySelector('[data-i]')?.dataset.i);
}
