import { cold, hot } from './chaleur';
import { painter } from './peintre';
import { held as pinned } from './section-figee';

/** Visite de la maison : caméra thermique, puis une étape par palier de défilement. */
export function visite() {
  const $ = (i) => document.getElementById(i),
    view = $('view'),
    cv = $('c'),
    lens = $('lens');
  const G = painter(cv);
  // sans WebGL, la photo fixe et le premier texte restent en place
  if (!G) {
    $('stage').style.height = '100svh';
    lens.hidden = true;
    $('cue').hidden = true;
    return;
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [HH, HC] = [hot, cold].map((x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0))),
    ap = (s) => s.replace(/'/g, '’'),
    cl = (x, a, b) => Math.min(b, Math.max(a, x));
  // points chauds, en proportion de l'image
  const F = [
    { p: [0.625, 0.365], h: 'La toiture laisse filer la chaleur', c: 'Toiture isolée' },
    { p: [0.6, 0.5], h: 'Vitrages peu performants', c: 'Fenêtres changées' },
    { p: [0.655, 0.61], h: 'Pont thermique au plancher', c: 'Pont thermique traité' },
    { p: [0.686, 0.73], h: "L'air passe autour de la porte", c: 'Porte étanche' },
  ];
  let veil,
    veilDay,
    dpr = 1,
    vz = 1,
    W,
    Hh,
    iw,
    ih,
    ox,
    oy,
    lw,
    lh,
    mob,
    cx,
    cy,
    tx = 0,
    ty = 0,
    mx = 0,
    my = 0,
    held = 0,
    user = 0,
    near = -1,
    since = 0,
    shown = -2;

  /* --- scène --- */
  const ss = (a, b, x) => {
    const t = cl((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const D = [2576, 1449],
    n = (x, y) => [x / D[0], y / D[1]],
    q = (x, y) => n(1440 + x / 3, 600 + y / 3); // q : relevé sur l'agrandissement de l'intérieur
  const small = innerWidth < 860 ? '-m' : '',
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
  let where = 0;
  const seek = pinned($('stage'), 5.4, (p) => {
    where = p;
  });
  const E = ['Caméra thermique', 'Infrarouge', 'Toiture', 'Intérieur', "Fuites d'air", 'Chez vous'];
  E.forEach((t, i) => {
    const li = document.createElement('li'),
      b = document.createElement('button');
    b.textContent = ap(t);
    b.setAttribute('aria-label', ap(t));
    b.onclick = () => {
      if (!calm && ready && Math.abs(i - P) > 1.01) jump = i;
      seek(i);
      where = i;
    };
    li.append(b);
    $('rail').append(li);
  });
  const LAB = [
    [2, n(1700, 545), 'Laine isolante'],
    [2, n(1560, 270), 'Tuiles et charpente'],
    [3, q(1735, 300), "Ballon d'eau chaude"],
    [3, q(595, 640), 'Radiateur'],
    [3, q(1792, 1150), "Réseau d'eau"],
    [4, n(1768, 1010), 'Bas et tour de porte'],
    [4, n(1590, 700), 'Joints de fenêtre'],
  ].map(([s, p, t]) => {
    const e = document.createElement('div');
    e.className = 'lab';
    e.innerHTML = `<span>${ap(t)}</span>`;
    $('labs').append(e);
    return { s, p, e };
  });
  const VIEW = [
    [1, 0.7, 0.6],
    [1.07, 0.72, 0.62],
    [1, 0.72, 0.6],
    [1.2, 0.78, 0.66],
    [1.13, 0.74, 0.7],
    [1, 0.7, 0.6],
  ]; // un cadrage par étape
  const T = [...document.querySelectorAll('.txt')];
  function size() {
    W = view.clientWidth;
    mob = W < 860;
    Hh = $('pic').clientHeight;
    const d = (dpr = Math.min(devicePixelRatio, 1.75));
    G.size(W, Hh, d);
    lw = mob ? 62 : cl(W * 0.095, 100, 150);
    lh = lw * 0.78;
    lens.style.width = lw * 2 + 'px';
    lens.style.height = lh * 2 + 'px';
    frame(1, 0.7, 0.6);
    // voile sombre sous le texte, peint une fois puis réutilisé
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
    const n0 = 'rgba(9,22,40,0)',
      topV = [
        0,
        0,
        0,
        1,
        [
          [0, 'rgba(9,22,40,.5)'],
          [0.18, n0],
        ],
      ];
    veil = mob
      ? V([
          topV,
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
              [0, 'rgba(9,22,40,.62)'],
              [0.4, 'rgba(9,22,40,.2)'],
              [0.56, n0],
            ],
          ],
          topV,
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
    veilDay = mob
      ? V([
          [
            0,
            1,
            0,
            0,
            [
              [0, '#dfe6ea'],
              [0.25, 'rgba(223,230,234,0)'],
            ],
          ],
        ])
      : null;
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
    vz = z;
    const k = Math.max(W / 16, Hh / 9) * z,
      [px, py] = mob ? [0.69, 0.5] : [0.62, 0.6],
      bw = (k * 16) / z,
      bh = (k * 9) / z;
    iw = k * 16;
    ih = k * 9;
    ox = (W - bw) * px - fx * (iw - bw);
    oy = (Hh - bh) * py - fy * (ih - bh);
  }
  addEventListener('resize', size);
  size();
  const at = (p) => [ox + p[0] * iw, oy + p[1] * ih];
  cx = W * 0.8;
  cy = Hh * 0.2;
  view.addEventListener('pointermove', (e) => {
    const b = view.getBoundingClientRect();
    mx = e.clientX - b.left;
    my = e.clientY - b.top;
    user = e.target.closest('.top,.txt a,.rail') ? 0 : performance.now();
  });
  view.addEventListener('pointerleave', () => {
    user = 0;
  });

  load('nuit', 'nuit' + small);
  load('ir', 'infrarouge' + small);
  const later = [
    ['plate', 'sans-toit' + small],
    ['roof', 'toit'],
    ['open', 'ouverte' + small],
    ['olive', 'olivier'],
    ['day', 'matin' + small],
    ['cold', 'infrarouge-froid' + small],
  ];
  const rest = () => later.forEach((x, n) => setTimeout(() => load(...x), 150 * n));
  document.readyState === 'complete' ? rest() : addEventListener('load', rest);
  const temp = (H, x, y) => {
    const u = cl((x - ox) / iw, 0, 0.999) * 159,
      v = cl((y - oy) / ih, 0, 0.999) * 89,
      i = u | 0,
      k = v | 0,
      a = u - i,
      b = v - k,
      h = (m, r) => H[r * 160 + m];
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
  function draw(P, t) {
    const i = Math.min(4, Math.floor(P)),
      f = cl(P - i, 0, 1),
      a = ss(0, 0.52, f),
      b = ss(0.48, 1, f),
      one = ss(0, 1, f);
    const irOn = i === 0 ? one : 0,
      irOff = i === 1 ? a : 0,
      lift = i === 1 ? b : i === 2 ? 1 - a : 0,
      open = i === 2 ? b : i === 3 ? 1 - a : 0,
      air = i === 3 ? b : i === 4 ? 1 - ss(0, 0.4, f) : 0,
      day = i === 4 ? one : 0,
      bob = calm ? 0 : 1;
    const A = VIEW[i],
      B = VIEW[i + 1],
      v = A.map((x, k) => x + (B[k] - x) * one);
    frame(mob ? 1 + (v[0] - 1) * 0.3 : v[0], v[1], v[2]);
    const u = iw / 1500;
    if (day < 1) {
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
      if (irOn > 0) {
        const w = W * irOn;
        pic('ir', 1, box(W - w, 0, w, Hh));
        bar(W - w, irOn);
      }
      if (i === 1 && irOff < 1) {
        const w = W * (1 - irOff);
        pic('ir', 1, box(0, 0, w, Hh));
        bar(w, irOff);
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
    }
    pic('day', day);
    shade(veil, 1 - day);
    shade(veilDay, day);
    return day;
  }
  const bar = (x, k) => {
    if (k > 0 && k < 1) G.poly(G.white, box(x - 1, 0, 2, Hh), Z);
  };
  // clic sur une étape éloignée : fondu direct de l'image affichée vers la bonne, sans jouer les étapes intermédiaires
  const ghost = document.createElement('canvas');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none';
  cv.after(ghost);
  const FADE = 550,
    leap = (t, now) => {
      draw(P, t);
      G.flush();
      ghost.width = cv.width;
      ghost.height = cv.height;
      ghost.getContext('2d').drawImage(cv, 0, 0);
      ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'ease-in-out' });
      P = jump;
      jump = -1;
      leapt = now;
    };
  let prev = 0,
    P = 0,
    ready = false,
    stage = -1,
    jump = -1,
    leapt = -1e4;
  function tick(now) {
    requestAnimationFrame(tick);
    const away = $('stage').getBoundingClientRect().bottom < 0,
      aim = Math.round(cl(where, 0, 5));
    if (away) {
      P = aim;
      if (stage === aim) return;
    }
    const dt = Math.min(0.05, (now - prev) / 1000),
      t = now / 1000;
    prev = now;
    if (jump >= 0) leap(t, now);
    const goal = aim,
      gap = goal - P,
      step = dt * Math.max(0.62, Math.abs(gap) * 0.85);
    P = calm || Math.abs(gap) <= step ? goal : P + Math.sign(gap) * step; // chaque transition se joue seule, à vitesse constante
    if (queue.length && (P === goal || !im.ir)) {
      const [k, i] = queue.shift();
      im[k] = G.texture(i);
    }
    if (!im.nuit) return;
    if (im.nuit && !ready) {
      ready = true;
      $('base').style.visibility = 'hidden';
    }
    const day = draw(P, t),
      first = P < 0.02,
      end = P > 4.98,
      on = first || end;
    if (goal !== stage) {
      stage = goal;
      T.forEach((x, k) => x.classList.toggle('off', k !== goal));
      [...$('rail').children].forEach((l, k) => l.firstChild.classList.toggle('on', k === goal));
      $('rail').parentElement.classList.toggle('off', goal === 0);
      $('cue').classList.toggle('off', goal > 0);
    }
    view.classList.toggle('day', day > 0.5);
    view.classList.toggle('free', !on);
    LAB.forEach((l) => {
      const o = mob ? 0 : (1 - ss(0.02, 0.14, Math.abs(P - l.s))) * ss(0.4, 1, (now - leapt) / FADE);
      l.e.style.opacity = o;
      if (o) {
        const [x, y] = at(l.p);
        l.e.style.transform = `translate(${x}px,${y}px)`;
      }
    });
    // la caméra ne quitte pas la maison : elle suit la souris dessus, et reprend sa ronde dès qu'elle en sort
    const [hx, hy] = at(HOUSE[0]),
      [hX, hY] = at(HOUSE[1]),
      [sx, sy] = at(HOUSE[2]),
      roof = (x) => hy + (sy - hy) * ss(sx, sx + lw, x),
      inside = (g) => user && mx > hx - g && mx < hX + g && my > roof(mx) - g && my < hY + g;
    // on l'attrape sur la maison, on ne la lâche qu'à bonne distance et après un court délai
    if (inside(0) || (held && inside(cl(W * 0.09, 40, 150)))) held = now;
    const mine = on && held && now - held < 900 && (!user || now - user < 8000);
    if (!mine) held = 0;
    [tx, ty] = mine ? [mx, my] : at(F[calm ? 0 : Math.floor(now / 5200) % F.length].p);
    tx = cl(tx, hx + lw / 2, Math.min(hX, W) - lw / 2);
    ty = cl(ty, roof(tx) + lh / 2, hY - lh / 2);
    view.classList.toggle('aim', !!(mine && inside(0)));
    const s = calm ? 1 : 1 - Math.exp(-dt * (mine ? 20 : 2.4));
    cx += (tx - cx) * s;
    cy += (ty - cy) * s;
    lens.classList.toggle('off', !on);
    if (!on) return G.flush();
    lens.style.transform = `translate(${cx - lw}px,${cy - lh}px)`;
    pic(end ? 'cold' : 'ir', 1, box(cx - lw, cy - lh, lw * 2, lh * 2));
    G.flush();
    $('t').textContent =
      (end ? -3 + (temp(HC, cx, cy) + 3) * 0.55 : temp(HH, cx, cy))
        .toFixed(1)
        .replace('.', ',')
        .replace('-', '−') + ' °C';
    let m = -1,
      d = mob ? 32 : 60;
    F.forEach((f, i) => {
      const [x, y] = at(f.p),
        v = Math.hypot(x - cx, y - cy);
      if (v < d) {
        d = v;
        m = i;
      }
    });
    const key = m < 0 ? -1 : m + (end ? 10 : 0);
    if (key !== shown) {
      shown = key;
      if (m >= 0) $('cap').textContent = ap(end ? F[m].c : F[m].h);
      $('cap').classList.toggle('off', m < 0);
    }
  }
  requestAnimationFrame(tick);
}
