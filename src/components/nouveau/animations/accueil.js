import { commun } from './commun';
import { ciotat, parcs, size } from './parcs';
import { held } from './section-figee';
import { visite } from './visite';

/** Accueil : raisons, avant/après, carte des parcs, questions. */
export function accueil() {
  commun();
  const $ = (i) => document.getElementById(i),
    B = [1235, 1665, 2375, 2345];
  // quatre raisons : la nouvelle photo recouvre l'ancienne comme un rideau
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    rows = [...$('why').children],
    phs = [...$('phs').children];
  let cur = 0,
    z = 5;
  phs[0].style.zIndex = z;
  rows.forEach((r) => r.querySelector('button').setAttribute('aria-expanded', r === rows[0]));
  const go = (k) => {
    if (k === cur) return;
    const d = k > cur ? 100 : -100;
    cur = k;
    const o = { duration: calm ? 0 : 750, easing: 'cubic-bezier(.35,.7,.15,1)' };
    rows.forEach((r, i) => {
      r.classList.toggle('on', i === k);
      r.querySelector('button').setAttribute('aria-expanded', i === k);
    });
    phs[k].style.zIndex = ++z;
    phs[k].animate([{ transform: `translateX(${d}%)` }, { transform: 'none' }], o);
    phs[k].firstChild.animate([{ transform: `translateX(${-d}%)` }, { transform: 'none' }], o);
  };
  const jump = held($('missions'), rows.length, (p) => go(Math.floor(p)));
  rows.forEach((r, k) => {
    r.querySelector('button').onclick = () => {
      if (!jump(k + 0.3)) go(k);
    };
  });
  // Pierre-Yves : toutes les questions restent visibles, le défilement ouvre la suivante et referme la précédente
  const qa = [...$('qs').querySelectorAll(':scope > div')];
  let qi = -1;
  const ask = (k) => {
    if (k === qi) return;
    qi = k;
    qa.forEach((q, n) => {
      q.classList.toggle('on', n === k);
      q.querySelector('button').setAttribute('aria-expanded', n === k);
    });
  };
  ask(0);
  const turn = held($('py'), qa.length, (p) => ask(Math.floor(p)));
  qa.forEach((q, k) => {
    q.querySelector('button').onclick = () => {
      if (!turn(k + 0.4)) ask(k);
    };
  });
  // avant et après travaux : la séparation se fait glisser à la souris, au doigt ou au clavier
  const scene = $('scene'),
    cut = $('cut'),
    lo = 22,
    hi = 78;
  let at = 50,
    sweep;
  const split = (v) => {
    at = Math.min(hi, Math.max(lo, v));
    scene.style.setProperty('--x', at + '%');
    cut.setAttribute('aria-valuenow', Math.round(((at - lo) / (hi - lo)) * 100));
  };
  const slide = (e) => split(((e.clientX - scene.getBoundingClientRect().left) / scene.offsetWidth) * 100);
  scene.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    cancelAnimationFrame(sweep);
    scene.setPointerCapture(e.pointerId);
    slide(e);
  });
  scene.addEventListener('pointermove', (e) => {
    if (scene.hasPointerCapture(e.pointerId)) slide(e);
  });
  cut.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -99, End: 99 }[e.key];
    if (d) {
      e.preventDefault();
      cancelAnimationFrame(sweep);
      split(at + d);
    }
  });
  // à l'arrivée, la séparation traverse la maison une fois : on comprend qu'elle bouge
  if (!calm) {
    split(hi);
    new IntersectionObserver(
      (e, o) => {
        if (!e.some((x) => x.isIntersecting)) return;
        o.disconnect();
        let t0;
        const go = (t) => {
          t0 ??= t;
          const k = Math.min(1, (t - t0) / 1500);
          split(hi + (50 - hi) * (1 - (1 - k) ** 4));
          if (k < 1) sweep = requestAnimationFrame(go);
        };
        sweep = requestAnimationFrame(go);
      },
      { threshold: 0.6 },
    ).observe(scene);
  }
  const file = {
    pyr: 'pnr-pyrenees-catalanes.jpg',
    nar: 'pnr-narbonnaise.jpg',
    cev: 'parc-national-cevennes.png',
    cam: 'pnr-camargue.jpg',
    alp: 'pnr-alpilles.png',
    lub: 'pnr-luberon.jpg',
    ven: 'pnr-mont-ventoux.png',
    bar: 'pnr-baronnies-provencales.png',
    bau: 'pnr-sainte-baume.png',
    ver: 'pnr-verdon.jpg',
    aza: 'pnr-prealpes-azur.png',
    que: 'pnr-queyras.png',
  };
  const ids = Object.keys(file),
    svg = $('shapes'),
    names = $('names'),
    map = $('map'),
    geo = $('geo');
  svg.setAttribute('viewBox', `0 0 ${size[0]} ${size[1]}`);
  svg.innerHTML = ids.map((i) => `<path data-i="${i}" fill-rule="evenodd" d="${parcs[i].d}"/>`).join('');
  names.innerHTML =
    ids.map((i) => `<span data-i="${i}">${parcs[i].n.replace("'", '’')}</span>`).join('') +
    '<span class="home">ECO2BAT, La Ciotat</span>';
  $('logos').innerHTML = ids
    .map(
      (i) =>
        `<li data-i="${i}"><button><img loading="lazy" src="/references/${file[i]}" alt="${i === 'cev' ? 'Parc national' : 'Parc naturel régional'} : ${parcs[i].n}"></button></li>`,
    )
    .join('');
  const pick = (i) =>
    document.querySelectorAll('#terr [data-i]').forEach((x) => x.classList.toggle('on', x.dataset.i === i));
  const over = (e) => {
    const x = e.target.closest('[data-i]');
    if (x) pick(x.dataset.i);
  };
  for (const el of [svg, $('logos')])
    for (const ev of ['pointerover', 'focusin', 'click']) el.addEventListener(ev, over);
  let near = false;
  const place = () => {
    const w = map.clientWidth,
      h = map.clientHeight,
      wide = innerWidth > 860,
      l = wide ? w * 0.1 : 0,
      k = Math.min((w - l) / (B[2] - B[0]), (h * (wide ? 0.92 : 1)) / (B[3] - B[1]));
    const x = l + (w - l - (B[2] - B[0]) * k) / 2 - B[0] * k,
      y = (h * (wide ? 0.96 : 1) - (B[3] - B[1]) * k) / 2 - B[1] * k;
    geo.style.width = size[0] * k + 'px';
    geo.style.height = size[1] * k + 'px';
    const s = Math.min((w * 0.94) / (size[0] * k), (h * 0.88) / (size[1] * k));
    geo.style.transform = near
      ? `translate(${x}px,${y}px)`
      : `translate(${(w - size[0] * k * s) / 2 + (wide ? w * 0.04 : 0)}px,${h * 0.04}px) scale(${s})`;
    map.classList.toggle('wide', !near);
    $('all').textContent = near ? 'Voir toute la France' : 'Revenir au Sud';
    names.childNodes.forEach((n) => {
      const p = parcs[n.dataset.i],
        [a, b] = p ? [p.x, p.y] : ciotat;
      const hw = n.offsetWidth / 2 + 6;
      n.style.left = Math.min(w - (hw > 6 ? hw : 0), Math.max(wide ? 0 : hw, x + a * k)) + 'px';
      n.style.top = y + b * k + 'px';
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
  place();
  pick('bau');

  visite();
}
