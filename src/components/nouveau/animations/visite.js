import { hot } from './chaleur';
import { painter } from './peintre';

/**
 * Visite de la maison : la caméra thermique suit la souris et révèle les points
 * importants sur son passage. Un clic sur un point joue sa scène, un second la referme.
 */
export function visite() {
  const $ = (i) => document.getElementById(i),
    view = $('view'),
    cv = $('c'),
    lens = $('lens');
  // sans WebGL, la photo reste fixe : les bulles ne changent que le texte
  const G = painter(cv);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ap = (s) => s.replace(/'/g, '’'),
    cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const HH = Uint8Array.from(atob(hot), (c) => c.charCodeAt(0));
  // téléphone et tablette tenue droite : mêmes conditions que dans `nouveau.css`
  const etroit = matchMedia('(max-width: 860px), (max-width: 1100px) and (orientation: portrait)');
  let veil, W, Hh, iw, ih, ox, oy, mob, lw, lh;
  // caméra : position, cible, souris
  let cx,
    cy,
    mx = 0,
    my = 0,
    held = 0,
    user = 0,
    shown = 0,
    capW = 0;

  /* --- scène --- */
  const ss = (a, b, x) => {
    const t = cl((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const D = [2576, 1449],
    n = (x, y) => [x / D[0], y / D[1]],
    q = (x, y) => n(1440 + x / 3, 600 + y / 3); // q : relevé sur l'agrandissement de l'intérieur
  const small = innerWidth <= 600 ? '-m' : '',
    im = {},
    queue = [];
  const load = (k, f) => {
    const i = new Image();
    i.onload = () => i.decode().then(() => queue.push([k, i]));
    i.src = `/nouveau/${f}.webp`;
  };
  const WALLS = [
      [1408, 576],
      [2108, 627],
      [2108, 1210],
      [1205, 1210],
      [1205, 664],
      [1300, 468],
    ].map((p) => n(...p)),
    FAC = [
      [1450, 606],
      [2048, 640],
      [2048, 1152],
      [1450, 1174],
    ].map((p) => n(...p)),
    LIFT = 248 / 1530;
  const HOUSE = [n(1205, 415), n(2385, 1200), n(2116, 845)]; // cadre de la maison et du cabanon ; 3e point : là où le toit s'arrête et où le cabanon commence
  const RAD = [
    [535, 545, 655, 755],
    [1630, 560, 1760, 780],
    [668, 1385, 810, 1650],
    [1650, 1385, 1785, 1620],
  ].map(([a, b, c, d]) => [q(a, b), q(c, d)]);
  const PIPES = [
    [
      [1778, 155],
      [1778, 490],
      [1705, 490],
      [1700, 455],
    ],
    [
      [1670, 460],
      [1680, 520],
      [1778, 522],
      [1785, 755],
    ],
    [
      [1625, 755],
      [1080, 755],
      [1065, 730],
      [1065, 655],
      [1095, 640],
    ],
    [
      [1210, 945],
      [1590, 930],
      [1780, 925],
      [1790, 1020],
      [1793, 1390],
    ],
  ].map((l) => l.map((p) => q(...p)));
  const HOLES = [
    [1508, 652, 1588, 795],
    [1734, 668, 1800, 803],
    [1941, 680, 2001, 808],
    [1508, 932, 1588, 1084],
    [1943, 935, 2003, 1082],
    [1731, 932, 1805, 1155],
  ];
  const PUFF = document.createElement('canvas');
  {
    PUFF.width = PUFF.height = 64;
    const c = PUFF.getContext('2d'),
      r = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(165,215,255,1)');
    r.addColorStop(0.4, 'rgba(130,195,255,.42)');
    r.addColorStop(1, 'rgba(110,180,255,0)');
    c.fillStyle = r;
    c.fillRect(0, 0, 64, 64);
  }
  const rnd = (i) => {
    const x = Math.sin(i * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };
  const AIR = Array.from({ length: 420 }, (_, i) => {
    const [a, b, c, d] = HOLES[i % 6],
      u = rnd(i + 1),
      s = Math.floor(i / 6) % 4;
    const e =
      s === 0
        ? [a, b + u * (d - b)]
        : s === 1
          ? [c, b + u * (d - b)]
          : s === 2
            ? [a + u * (c - a), d]
            : [a + u * (c - a), b];
    const N = [
        [-1, 0],
        [1, 0],
        [0, 1],
        [0, -1],
      ][s],
      r = 48 + 62 * rnd(i + 900),
      w = (rnd(i + 400) - 0.5) * 120;
    return {
      e,
      c: [e[0] + N[0] * r * 0.55 - N[1] * w * 0.15, e[1] + N[1] * r * 0.55 + N[0] * w * 0.15],
      s: [e[0] + N[0] * r + N[1] * w, e[1] + N[1] * r + N[0] * w],
      v: 0.3 + 0.25 * rnd(i + 70),
      o: rnd(i + 33),
    };
  });
  const LAB = [
    [1, [0.7, 0.385], 'Toiture'],
    [1, [0.735, 0.612], 'Plancher'],
    [1, [0.687, 0.72], "Porte d'entrée"],
    [2, n(1700, 545), 'Laine isolante'],
    [2, n(1920, 370), 'Tuiles et charpente'],
    [3, q(1735, 300), "Ballon d'eau chaude"],
    [3, q(595, 640), 'Radiateur'],
    [3, q(1792, 1150), "Réseau d'eau"],
    [4, n(1768, 1150), 'Bas de porte'],
    [4, n(1975, 960), 'Joints de fenêtre'],
  ].map(([s, p, t]) => {
    const e = document.createElement('div');
    e.className = 'lab';
    e.innerHTML = `<span>${ap(t)}</span>`;
    $('labs').append(e);
    return { s, p, e };
  });
  // un cadrage par scène ; 0 : vue de départ
  const VIEW = [
    [1, 0.7, 0.6],
    [1.07, 0.72, 0.62],
    [1, 0.72, 0.6],
    [1.2, 0.78, 0.66],
    [1.13, 0.74, 0.7],
  ];
  // points à révéler, par scène : place en proportion de l'image, et ce que dit la caméra
  const SPOT = {
    2: { p: [0.65, 0.37], h: 'La toiture laisse filer la chaleur' },
    1: { p: [0.599, 0.5], h: 'Vitrages peu performants' },
    3: { p: [0.735, 0.612], h: 'Pont thermique au plancher' },
    4: { p: [0.687, 0.72], h: "L'air passe autour de la porte" },
  };
  const dots = [...$('pts').children].map((e) => ({ e, s: +e.dataset.scene }));
  const T = [...document.querySelectorAll('.txt')];
  function size() {
    W = view.clientWidth;
    mob = etroit.matches;
    Hh = $('pic').clientHeight;
    frame(...VIEW[0]);
    if (!G) return place(0);
    G.size(W, Hh, Math.min(devicePixelRatio, 1.75));
    lw = mob ? cl(W * 0.17, 60, 120) : cl(W * 0.095, 100, 150);
    lh = lw * 0.78;
    lens.style.width = lw * 2 + 'px';
    lens.style.height = lh * 2 + 'px';
    // voile sombre sous le texte, le même que sur le dernier écran (`.fin:after`), peint une fois puis réutilisé
    const V = (stops) => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(W / 3);
      c.height = Math.ceil(Hh / 3);
      const x = c.getContext('2d');
      stops.forEach(([a, b, d, e, l]) => {
        const q = x.createLinearGradient(a * c.width, b * c.height, d * c.width, e * c.height);
        l.forEach(([p, r]) => q.addColorStop(p, r));
        x.fillStyle = q;
        x.fillRect(0, 0, c.width, c.height);
      });
      return G.texture(c);
    };
    const n0 = 'rgba(9,20,34,0)';
    veil = mob
      ? V([
          [
            0,
            1,
            0,
            0,
            [
              [0, '#0d1a2b'],
              [0.25, 'rgba(13,26,43,0)'],
            ],
          ],
        ])
      : V([
          [
            0,
            0,
            1,
            0,
            [
              [0, 'rgba(9,20,34,.86)'],
              [0.42, 'rgba(9,20,34,.45)'],
              [0.66, n0],
            ],
          ],
          [
            0,
            1,
            0,
            0,
            [
              [0, 'rgba(8,16,28,.82)'],
              [0.24, 'rgba(8,16,28,0)'],
            ],
          ],
        ]);
  }
  const FULL = () => [
      [0, 0],
      [W, 0],
      [W, Hh],
      [0, Hh],
    ],
    box = (x, y, w, h) => [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    Z = () => [0.5, 0.5];
  const shade = (c, a) => {
    if (c && a > 0) G.poly(c, FULL(), (x, y) => [x / W, y / Hh], [1, 1, 1, a]);
  };
  function frame(z, fx, fy) {
    const k = Math.max(W / 16, Hh / 9) * z,
      [px, py] = mob ? [0.72, 0.5] : [0.62, 0.6],
      bw = (k * 16) / z,
      bh = (k * 9) / z;
    iw = k * 16;
    ih = k * 9;
    ox = (W - bw) * px - fx * (iw - bw);
    oy = (Hh - bh) * py - fy * (ih - bh);
  }
  const at = (p) => [ox + p[0] * iw, oy + p[1] * ih];
  // le point du toit monte avec lui
  const place = (lift) =>
    dots.forEach(({ e, s }) => {
      const [x, y] = at(SPOT[s].p);
      e.style.transform = `translate(${x}px,${y - (s === 2 ? LIFT * lift * ih : 0)}px)`;
    });

  /* --- choix d'un point --- */
  let goal = 0;
  const pick = (k) => {
    goal = k;
    T.forEach((x, i) => x.classList.toggle('off', i !== k));
    dots.forEach(({ e, s }) => e.setAttribute('aria-pressed', s === k));
  };
  // au doigt, toucher un point encore caché amène seulement la caméra : il faut le voir pour l'ouvrir
  let press = null;
  view.addEventListener('pointerdown', (e) => {
    press = e.target.closest('.pts button');
  });
  dots.forEach(({ e, s }) => {
    e.onclick = (ev) => {
      if (ev.detail && press !== e) return; // detail vaut 0 au clavier
      pick(goal === s ? 0 : s);
    };
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && goal) pick(0);
  });
  addEventListener('resize', size);
  size();
  // pas de caméra pour révéler les points : ils restent tous affichés
  if (!G) return view.classList.add('fixe');
  cx = W * 0.8;
  cy = Hh * 0.2;
  const aim = (e) => {
    const b = view.getBoundingClientRect();
    mx = e.clientX - b.left;
    my = e.clientY - b.top;
    user = e.target.closest('a') ? 0 : performance.now();
  };
  view.addEventListener('pointermove', aim);
  view.addEventListener('pointerdown', aim);
  // au doigt, la caméra reste un moment là où l'on a touché
  view.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') user = 0;
  });

  load('nuit', 'nuit' + small);
  load('ir', 'infrarouge' + small);
  const later = [
    ['plate', 'sans-toit' + small],
    ['roof', 'toit'],
    ['open', 'ouverte' + small],
    ['olive', 'olivier'],
  ];
  const rest = () => later.forEach((x, n) => setTimeout(() => load(...x), 150 * n));
  if (document.readyState === 'complete') rest();
  else addEventListener('load', rest);
  const temp = (x, y) => {
    const u = cl((x - ox) / iw, 0, 0.999) * 159,
      v = cl((y - oy) / ih, 0, 0.999) * 89,
      i = u | 0,
      k = v | 0,
      a = u - i,
      b = v - k,
      h = (m, r) => HH[r * 160 + m];
    return (
      -3 +
      (21 *
        ((h(i, k) * (1 - a) + h(i + 1, k) * a) * (1 - b) +
          (h(i, k + 1) * (1 - a) + h(i + 1, k + 1) * a) * b)) /
        255
    );
  };
  const pic = (k, a = 1, pts = FULL(), dy = 0) => {
    if (im[k] && a > 0)
      G.poly(im[k], pts, (x, y) => [(x - ox) / iw, (y - oy) / ih - dy], [1, 1, 1, Math.min(1, a)]);
  };
  const part = (k, b, dy = 0, a = 1) => {
    if (!im[k]) return;
    const X = ox + b[0] * iw,
      Y = oy + (b[1] + dy) * ih,
      w = (b[2] - b[0]) * iw,
      h = (b[3] - b[1]) * ih;
    G.poly(im[k], box(X, Y, w, h), (x, y) => [(x - X) / w, (y - Y) / h], [1, 1, 1, a]);
  };
  const spot = (x, y, R, c) =>
    G.poly(
      im.puff,
      box(x - R, y - R, 2 * R, 2 * R),
      (a, b) => [(a - x + R) / (2 * R), (b - y + R) / (2 * R)],
      c,
      true,
    );
  const seg = ([x, y], [X, Y], w, c) => {
    const l = Math.hypot(X - x, Y - y) || 1,
      a = ((-(Y - y) / l) * w) / 2,
      b = (((X - x) / l) * w) / 2;
    G.poly(
      G.white,
      [
        [x + a, y + b],
        [X + a, Y + b],
        [X - a, Y - b],
        [x - a, y - b],
      ],
      Z,
      c,
    );
  };
  {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d'),
      r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    [
      [0, 1],
      [0.25, 0.68],
      [0.5, 0.3],
      [0.75, 0.08],
      [1, 0],
    ].forEach(([p, a]) => r.addColorStop(p, `rgba(255,255,255,${a})`));
    x.fillStyle = r;
    x.fillRect(0, 0, 128, 128);
    im.puff = G.texture(c);
  }
  // scène k, ouverte de 0 (maison fermée) à 1
  function draw(k, open1, t) {
    const e = ss(0, 1, open1),
      ir = k === 1 ? e : 0,
      lift = k === 2 ? e : 0,
      open = k === 3 ? e : 0,
      air = k === 4 ? e : 0,
      bob = calm ? 0 : 1,
      v = VIEW[0].map((x, i) => x + (VIEW[k][i] - x) * e);
    frame(mob ? 1 + (v[0] - 1) * 0.3 : v[0], v[1], v[2]);
    const u = iw / 1500;
    pic('nuit');
    if (lift > 0) {
      const q = Math.min(1, lift * 22);
      pic('plate', q);
      part(
        'roof',
        [0.459926, 0.124183, 0.830515, 0.344444],
        LIFT * (1 - lift) - bob * Math.sin(t * 1.1) * 0.0035 * lift,
        q,
      );
      pic('plate', q, WALLS.map(at));
    }
    if (open > 0 && im.open) {
      pic('open', open * 5);
      if (open < 0.999) {
        const dy = open * 0.41,
          F4 = FAC.map(at);
        pic('open', 1, F4);
        const y0 = Math.min(F4[0][1] + dy * ih, F4[3][1]),
          y1 = Math.min(F4[1][1] + dy * ih, F4[2][1]),
          l = F4[0][0],
          r = F4[1][0],
          h = 42 * u;
        G.poly(
          G.white,
          [
            [l, y0 - h],
            [r, y1 - h],
            [r, y1],
            [l, y0],
          ],
          Z,
          [
            [0.06, 0.03, 0, 0],
            [0.06, 0.03, 0, 0],
            [0.06, 0.03, 0, 0.5],
            [0.06, 0.03, 0, 0.5],
          ],
        );
        pic('nuit', 1, [[l, y0], [r, y1], F4[2], F4[3]], dy);
        seg([l, y0], [r, y1], 6 * u, [0.8, 0.72, 0.58, 1]);
      }
      part('olive', [0.554779, 0.503268, 0.586029, 0.772549]);
      const on = ss(0.8, 1, open);
      if (on > 0) {
        RAD.forEach(([p, r], k) => {
          const [x, y] = at(p),
            [X, Y] = at(r);
          spot((x + X) / 2, (y + Y) / 2, (Y - y) * 1.25, [
            1,
            0.32,
            0.07,
            on * (0.78 + bob * 0.2 * Math.sin(t * 1.7 + k)),
          ]);
        });
        PIPES.forEach((l) => {
          const q = l.map(at);
          for (let k = 1; k < q.length; k++) {
            seg(q[k - 1], q[k], 7 * u, [0.12, 0.55, 1, 0.3 * on]);
            seg(q[k - 1], q[k], 2.8 * u, [0.2, 0.64, 1, on]);
          }
          let o = ((bob * (t * 26 * u)) % (18 * u)) - 18 * u;
          for (let k = 1; k < q.length; k++) {
            const [x, y] = q[k - 1],
              [X, Y] = q[k],
              L = Math.hypot(X - x, Y - y);
            for (; o < L; o += 18 * u) {
              const s = Math.max(0, o) / L,
                e = Math.min(L, o + 5 * u) / L;
              if (e > s)
                seg([x + (X - x) * s, y + (Y - y) * s], [x + (X - x) * e, y + (Y - y) * e], 1.8 * u, [
                  0.92,
                  0.97,
                  1,
                  on,
                ]);
            }
            o -= L;
          }
        });
      }
    }
    // l'infrarouge balaie la photo de droite à gauche, à l'aller comme au retour
    if (ir > 0) {
      const w = W * ir,
        x = seen ? 0 : W - w;
      pic('ir', 1, box(x, 0, w, Hh));
      if (ir < 1) G.poly(G.white, box((seen ? w : x) - 1, 0, 2, Hh), Z);
    }
    if (air > 0) {
      G.poly(G.white, FULL(), Z, [0.024, 0.063, 0.125, 0.36 * air]);
      AIR.forEach((p) => {
        const h = ((calm ? 0.6 : t * p.v) + p.o) % 1.25,
          s = cl(h, 0, 1),
          w = 1 - s,
          [x, y] = at(
            n(
              w * w * p.s[0] + 2 * w * s * p.c[0] + s * s * p.e[0],
              w * w * p.s[1] + 2 * w * s * p.c[1] + s * s * p.e[1],
            ),
          );
        spot(x, y, (8 + 17 * w) * u, [0.62, 0.83, 1, 0.2 * air * Math.sin(Math.PI * cl(h / 1.2, 0, 1))]);
      });
    }
    shade(veil, 1);
    place(lift);
  }
  // la caméra ne quitte pas la maison : elle suit la souris dessus, et reprend sa ronde dès qu'elle en sort
  const camera = (now, dt) => {
    const on = k === 0 && goal === 0 && !!im.ir;
    lens.classList.toggle('off', !on);
    if (!on) {
      held = 0;
      view.classList.remove('aim');
      dots.forEach(({ e }) => e.classList.remove('vu'));
      return;
    }
    const [hx, hy] = at(HOUSE[0]),
      [hX, hY] = at(HOUSE[1]),
      [sx, sy] = at(HOUSE[2]),
      roof = (x) => hy + (sy - hy) * ss(sx, sx + lw, x),
      inside = (g) => user && mx > hx - g && mx < hX + g && my > roof(mx) - g && my < hY + g;
    // on l'attrape sur la maison, on ne la lâche qu'à bonne distance et après un court délai
    if (inside(0) || (held && inside(cl(W * 0.09, 40, 150)))) held = now;
    const mine = held && now - held < 900 && (!user || now - user < 8000);
    if (!mine) held = 0;
    let [tx, ty] = mine ? [mx, my] : at(SPOT[dots[calm ? 0 : Math.floor(now / 5200) % dots.length].s].p);
    tx = cl(tx, hx + lw / 2, Math.min(hX, W) - lw / 2);
    ty = cl(ty, roof(tx) + lh / 2, hY - lh / 2);
    view.classList.toggle('aim', !!(mine && inside(0)));
    const s = calm ? 1 : 1 - Math.exp(-dt * (mine ? 20 : 2.4));
    cx += (tx - cx) * s;
    cy += (ty - cy) * s;
    lens.style.transform = `translate(${cx - lw}px,${cy - lh}px)`;
    pic('ir', 1, box(cx - lw, cy - lh, lw * 2, lh * 2));
    $('t').textContent = temp(cx, cy).toFixed(1).replace('.', ',').replace('-', '−') + ' °C';
    // un point apparaît quand il approche du centre de la caméra, avec son explication dessous
    let m = 0,
      d = 1;
    dots.forEach(({ e, s }) => {
      const [x, y] = at(SPOT[s].p),
        v = Math.max(Math.abs(x - cx) / (lw * 0.62), Math.abs(y - cy) / (lh * 0.5));
      e.classList.toggle('vu', v < 1);
      if (v < d) {
        d = v;
        m = s;
      }
    });
    if (m !== shown) {
      shown = m;
      if (m) $('cap').textContent = $('dit').textContent = ap(SPOT[m].h);
      $('cap').classList.toggle('off', !m);
      capW = $('cap').offsetWidth;
    }
    // l'explication reste dans l'écran
    $('cap').style.marginLeft = Math.min(0, W - 3 - (cx - lw + capW)) + 'px';
  };
  const NEED = [[], ['ir'], ['plate', 'roof'], ['open', 'olive'], []];
  let prev = 0,
    k = 0, // scène affichée
    o = 0, // son ouverture
    seen = false, // ouverte jusqu'au bout
    ready = false,
    moving = false;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (view.getBoundingClientRect().bottom < 0) return;
    // une image par tour, jamais pendant un mouvement
    if (queue.length && !moving) {
      const [name, i] = queue.shift();
      im[name] = G.texture(i);
    }
    if (!im.nuit) return;
    if (!ready) {
      ready = true;
      $('base').style.visibility = 'hidden';
    }
    // on referme la scène en cours avant d'ouvrir la suivante
    if (k !== goal && o === 0) {
      k = goal;
      seen = false;
    }
    const to = k === goal && k && NEED[k].every((x) => im[x]) ? 1 : 0,
      was = o;
    if (calm) o = to;
    else o = to > o ? Math.min(1, o + dt / 1.3) : Math.max(to, o - dt / 0.7);
    if (o === 1) seen = true;
    moving = o !== was;
    draw(k, o, now / 1000);
    camera(now, dt);
    G.flush();
    LAB.forEach((l) => {
      const a = !mob && l.s === k ? ss(0.8, 1, o) : 0;
      l.e.style.opacity = a;
      if (a) {
        const [x, y] = at(l.p);
        l.e.style.transform = `translate(${x}px,${y}px)`;
      }
    });
  }
  requestAnimationFrame(tick);
}
