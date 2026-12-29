import { THREE, U, buildHouse, buildGarden, buildHorizon, makeRenderer, sun, tempAt, lerp, clamp, calm, ap } from './house.js';
const $ = (i) => document.getElementById(i); const hero = $('hero'), lens = $('lens');
const r = makeRenderer($('c')); r.toneMappingExposure = 1.05;
const S = new THREE.Scene(); S.fog = new THREE.Fog('#7f8a9c', 60, 420);
const cam = new THREE.PerspectiveCamera(32, 1, 0.5, 900);
const { H } = buildHouse({ lit: 0.95 }); S.add(H, buildGarden(), buildHorizon({ top: '#1b3354', mid: '#5d7391', low: '#eeb489', sea: '#5b7690', hill: ['#3b4a63', '#56657c'], land: '#7c7a5c' }));
S.add(new THREE.HemisphereLight('#a9c1e2', '#6a5a4c', 1.5)); sun(S, '#ffc08a', 2.3, [-24, 13, 22]);
[[-3.4, 1.4, 4.6], [3.2, 1.4, 4.6], [7.2, 1.3, 3.7]].forEach((p) => { const l = new THREE.PointLight('#ffa552', 9, 7, 1.7); l.position.set(...p); S.add(l); });

const F = [
  { n: 'Toiture', p: [-1.8, 7.05, 1.9], h: 'La chaleur monte, et la toiture la laisse sortir.', s: "Nous recensons l'isolation en place, puis nous classons les travaux utiles.", a: 'Rénovation énergétique' },
  { n: 'Plancher', p: [-1.7, 3.05, 3.55], h: 'Un pont thermique court au niveau du plancher.', s: "Invisible à l'œil nu. L'infrarouge montre si une isolation est homogène.", a: 'Mesures physiques' },
  { n: 'Fenêtres', p: [3.2, 4.45, 3.5], h: 'Les vitrages comptent dans votre étiquette énergie.', s: 'Le DPE recense les isolations et les équipements, puis modélise le logement.', a: 'DPE' },
  { n: "Bas de porte", p: [0, 0.35, 3.6], h: "Ici, c'est l'air qui passe.", s: "La porte soufflante mesure l'étanchéité du bâti et localise les défauts.", a: 'Contrôles RT2012' },
  { n: 'Eau chaude', p: [9.25, 1.45, 2.55], h: "Derrière ce mur, un ballon d'eau chaude.", s: "Une économie d'eau chaude est aussi une économie d'énergie.", a: 'AMO eau et énergie' },
];
let W, Hh, mob, lw, lh; const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }; let user = 0, active = -1, hold = 0, last = -1; const found = new Set();
const pts = $('pts'); F.forEach((f, i) => { const b = document.createElement('button'); b.textContent = f.n; b.onclick = () => { user = performance.now(); pinned = i; }; pts.append(b); });
let pinned = -1;
$('say').innerHTML = '<b>Cinq points chauds sont cachés sur cette façade.</b><span>Déplacez la caméra ou choisissez un endroit.</span>';
function size() {
  W = hero.clientWidth; Hh = hero.clientHeight; mob = W < 860; r.setSize(W, Hh, false); cam.aspect = W / Hh; cam.fov = mob ? 46 : 32;
  lw = mob ? 74 : Math.min(150, W * 0.105); lh = lw * 0.78; lens.style.width = lw * 2 + 'px'; lens.style.height = lh * 2 + 'px';
  if (mob) cam.setViewOffset(W, Hh, 0, -Hh * 0.06, W, Hh); else cam.setViewOffset(W, Hh, -W * 0.155, -Hh * 0.02, W, Hh);
}
addEventListener('resize', size); size(); cur.x = W * 0.72; cur.y = Hh * 0.3;
hero.addEventListener('pointermove', (e) => { if (e.target.closest('.panel,.top')) return; const b = hero.getBoundingClientRect(); tgt.x = e.clientX - b.left; tgt.y = e.clientY - b.top; user = performance.now(); pinned = -1; });
const v = new THREE.Vector3(), ray = new THREE.Raycaster(), nd = new THREE.Vector2(); const solids = []; H.traverseVisible((o) => o.isMesh && !o.isInstancedMesh && o.parent.visible && solids.push(o));
const proj = (p) => { v.set(...p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh]; };
const base = new THREE.Vector3(), t0 = performance.now(); let vis = true, fr = 0;
new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(hero);
r.setAnimationLoop((now) => {
  if (!vis) return; const t = Math.max(0, now - t0) / 1000; U.uTime.value = t; const intro = calm ? 1 : 1 - Math.pow(1 - clamp(t / 3.6), 4);
  const mx = calm ? 0 : (cur.x / W - 0.5), my = calm ? 0 : (cur.y / Hh - 0.5);
  mob ? base.set(-10 + mx * 2, 4.2, 37) : base.set(-11.5 + mx * 2.4, 3.1 - my * 1.1, 28.5);
  cam.position.set(lerp(base.x - 7, base.x, intro), lerp(base.y + 5, base.y, intro), lerp(base.z + 10, base.z, intro)); cam.lookAt(1.6, 3.5, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // visite automatique tant que le visiteur n'a pas pris la main
  if (pinned >= 0) [tgt.x, tgt.y] = proj(F[pinned].p);
  else if (!user || now - user > 14000) { const k = calm ? 0 : Math.floor(t / 4.6) % F.length; [tgt.x, tgt.y] = proj(F[k].p); }
  const sp = user && pinned < 0 && now - user < 14000 ? 0.24 : 0.045; cur.x = lerp(cur.x, tgt.x, calm ? 1 : sp); cur.y = lerp(cur.y, tgt.y, calm ? 1 : sp);
  lens.style.transform = `translate(${cur.x - lw}px,${cur.y - lh}px)`;
  const pr = r.getPixelRatio(); U.uLens.value.set(cur.x * pr, (Hh - cur.y) * pr, lw * pr, lh * pr);
  let near = -1, nd2 = mob ? 34 : 52; F.forEach((f, i) => { const [x, y] = proj(f.p); const d = Math.hypot(x - cur.x, y - cur.y); if (d < nd2) { nd2 = d; near = i; } });
  hold = near === last ? hold + 1 : 0; last = near;
  if (near >= 0 && hold === 14 && near !== active) {
    active = near; if (user) found.add(near); const f = F[near]; const all = found.size === F.length;
    $('say').innerHTML = ap(`<b>${f.h}</b><span>${f.s}</span> <a href="#missions">${f.a}</a>${all ? '<br><span>Vous avez tout trouvé. Chez vous, où seraient les points chauds ?</span>' : ''}`);
    [...pts.children].forEach((b, i) => { b.classList.toggle('ok', found.has(i)); b.classList.toggle('on', i === near); });
  }
  if (fr++ % 6 === 0) { nd.set(cur.x / W * 2 - 1, 1 - cur.y / Hh * 2); ray.setFromCamera(nd, cam); const h = ray.intersectObjects(solids, false)[0]; $('t').textContent = (h ? tempAt(h.point, h.object.material.userData.kind) : -2.8).toFixed(1).replace('.', ',') + ' °C'; }
  r.render(S, cam); if (fr === 3) hero.classList.add('ready');
});
