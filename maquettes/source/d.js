import { THREE, U, K, mat, tempAt, buildDome, buildHouse, buildGarden, makeRenderer, sun, lerp, clamp, calm, ss, ap } from './house2.js';
const $ = (i) => document.getElementById(i); const view = $('view');
const r = makeRenderer($('c')); r.toneMappingExposure = 1.3; const S = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(28, 1, 1, 700);
const { H, G, M } = buildHouse({ lit: 1 }); S.add(H); const garden = buildGarden(); S.add(garden);
const pl = mat(K.ground, '#b9b596', { noise: 0.02 }); const disc = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 15.5, 0.4, 160), pl); disc.position.set(2.8, -0.21, 1.6); disc.receiveShadow = true; S.add(disc);
const dome = buildDome(); S.add(dome); const hemi = new THREE.HemisphereLight('#ffffff', '#aebbc0', 1.2); S.add(hemi); const key = sun(S, '#fff3e2', 3, [-19, 20, 17], { size: 19, map: 4096 });
const glow = [[-3.2, 1.3, 4.4], [3.2, 1.3, 4.4], [6.9, 1.4, 3.4]].map((p) => { const l = new THREE.PointLight('#ffb066', 0, 7, 1.8); l.position.set(...p); S.add(l); return l; });
const C = (x) => new THREE.Color(x); // nuit, maquette, matin
const SKY = [[C('#12233a'), C('#3f5c7c')], [C('#d3dfe3'), C('#e6eced')], [C('#a9cfe2'), C('#f3e6d3')]], KEY = [C('#8fb0e0'), C('#fff3e2'), C('#ffe0b4')], GL = [C('#ffcf8a'), C('#6d8592')];
G.insul.visible = true; G.pipes.visible = true; G.blower.visible = true;
/* particules : air et eau */
const dot = new THREE.SphereGeometry(1, 8, 6); const mkP = (n, c) => { const m = new THREE.InstancedMesh(dot, new THREE.MeshBasicMaterial({ color: c, transparent: true }), n); m.frustumCulled = false; S.add(m); return m; };
const NA = 520, air = mkP(NA, '#1273c4'), NW = 90, wat = mkP(NW, '#d8f0ff'); const o = new THREE.Object3D();
const rnd = Array.from({ length: NA }, (_, i) => [0, 1, 2, 3].map((k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); }));
const leaks = [[-3.2, 4.6], [0, 4.6], [3.2, 4.6], [-3.2, 1.3], [3.2, 1.3]];
/* étapes : caméra, cible, et réglages */
const Q = [
  { n: 'Caméra thermique', c: [-15, 5.5, 31], t: [2.4, 3.3, 0], night: 1, garden: 1, lens: 1 },
  { n: 'Toiture', c: [-14, 15, 25], t: [1.6, 5, 0], roof: 1 },
  { n: 'Intérieur', c: [3, 8.4, 30], t: [2.6, 3.2, 0], front: 1, heat: 1, water: 1 },
  { n: "Fuites d'air", c: [-8, 4.4, 25], t: [1.4, 3.1, 1], air: 1 },
  { n: 'Chez vous', c: [-14, 7, 31], t: [2.4, 3.2, 0], day: 1, garden: 1, lens: 1 },
];
const F = [[[-1.8, 7.05, 1.9], 'La toiture laisse filer la chaleur', 'Toiture isolée'], [[-1.75, 3.0, 3.5], 'Pont thermique au plancher', 'Pont thermique traité'], [[3.2, 4.6, 3.3], 'Vitrages peu performants', 'Vitrages changés'], [[0, 0.4, 3.5], "L'air passe sous la porte", 'Porte étanche'], [[9.25, 1.5, 2.6], "Ballon d'eau chaude mal isolé", 'Ballon isolé']];
const L = [
  [1, [2.2, 7.3, 1.6], 'Isolant sous toiture'], [1, [-2.2, 10.2, 2], 'Tuiles et support'],
  [2, [-3.2, 3.5, 2.7], 'Radiateurs'], [2, [3.4, 4, -2.4], 'Salle de bains'], [2, [9.1, 1.9, -1], "Ballon d'eau chaude"],
  [3, [0.5, 1.1, 3.7], 'Porte soufflante'], [3, [3.8, 4.9, 3.6], "Entrée d'air"],
].map(([s, p, t]) => { const e = document.createElement('div'); e.className = t.startsWith('Ballon') || t.startsWith('Pont') ? 'lab l' : 'lab'; e.innerHTML = `<span>${ap(t)}</span>`; $('labs').append(e); return { s, p: new THREE.Vector3(...p), e }; });
const steps = [...document.querySelectorAll('.step')];
Q.forEach((q, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = ap(q.n); b.setAttribute('aria-label', ap(q.n)); b.onclick = () => scrollTo({ top: steps[i].offsetTop + $('steps').offsetTop + (i && i < 4 ? innerHeight * 0.12 : 0) }); li.append(b); $('rail').append(li); });
let W, Hh, mob; function size() { W = view.clientWidth; Hh = view.clientHeight; mob = W < 860; r.setSize(W, Hh, false); cam.aspect = W / Hh; cam.fov = mob ? 50 : 28; mob ? cam.setViewOffset(W, Hh, 0, Hh * 0.17, W, Hh) : cam.setViewOffset(W, Hh, -W * 0.2, -Hh * 0.005, W, Hh); }
addEventListener('resize', size); size();
const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let P = 0, vis = true, t0 = 0, prev = 0; new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(view);
const lens = $('lens'), tmp = new THREE.Color(), ray = new THREE.Raycaster(), nd = new THREE.Vector2(), solids = []; let cx = 900, cy = 300, tx = 0, ty = 0, user = 0, fr0 = 0, lw, lh; H.traverseVisible((o) => o.isMesh && !o.isInstancedMesh && !G.insul.children.includes(o) && ![G.pipes, G.solar, G.tank, G.blower].includes(o.parent) && solids.push(o));
const ls = () => { lw = mob ? 66 : Math.min(112, W * 0.08); lh = lw * 0.78; lens.style.width = lw * 2 + 'px'; lens.style.height = lh * 2 + 'px'; }; ls(); addEventListener('resize', ls);
addEventListener('pointermove', (e) => { const q = view.getBoundingClientRect(); if (e.clientY > q.bottom) return; tx = e.clientX; ty = e.clientY - q.top; user = performance.now(); });
const g = (i, k) => Q[i][k] || 0;
r.setAnimationLoop((now) => {
  if (!vis) return; t0 ||= now; const t = (now - t0) / 1000, dt = Math.min(0.05, t - prev); prev = t; U.uTime.value = t;
  // position dans la visite
  const raw = clamp(scrollY / (innerHeight * 1.25), 0, 4); P = calm ? Math.round(raw) : lerp(P, raw, 1 - Math.exp(-dt * 7)); 
  const i = Math.min(3, Math.floor(P)), f = ss(0.3, 0.95, P - i), m = (k) => lerp(g(i, k), g(i + 1, k), f); const cur = f > 0.5 ? i + 1 : i;
  const up = (s, d) => (calm ? 1 : 1 - Math.pow(1 - clamp((t - s) / d), 4)); // assemblage à l'arrivée
  a.set(...Q[i].c).lerp(b.set(...Q[i + 1].c), f); a.sub(b.set(1.5, 3, 0)).multiplyScalar(mob ? 1.62 : 1.3).add(b); cam.position.copy(a); cam.position.x += calm ? 0 : Math.sin(t * 0.25) * 0.5; cam.position.applyAxisAngle(b.set(0, 1, 0), (1 - up(0, 3.4)) * -0.9);
  a.set(...Q[i].t).lerp(b.set(...Q[i + 1].t), f); cam.lookAt(a); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e1 = 1, e2 = 1, e3 = 1;
  G.shell.scale.y = G.inside.scale.y = Math.max(0.001, e1); G.pipes.scale.y = Math.max(0.001, e1);
  const fr = m('front') + (1 - e2); G.front.position.set(0, -ss(0.15, 1, fr) * 9.5, fr * 5.5); G.front.visible = fr < 0.985; 
  const rl = m('roof'); G.roofMain.position.y = rl * 3.1 + (1 - e3) * 16; G.roofWing.position.y = rl * 1.4 + (1 - e3) * 13; G.insul.position.y = rl * 0.35; G.insul.visible = rl > 0.02 && e3 > 0.9;
  const nt = m('night'), dy = m('day'), cl = 1 - nt - dy; U.uClay.value = cl; M.line.opacity = 0.3 * cl; M.line.visible = cl > 0.02; M.heater.userData.u.uAcc.value = m('heat'); M.water.userData.u.uAcc.value = m('water'); M.boiler.userData.u.uAcc.value = Math.max(m('heat') * 0.0, m('water'));
  G.pipes.visible = m('water') > 0.02; M.insul.userData.u.uAccC.value.set('#e5b52c'); M.insul.userData.u.uAcc.value = rl;
  const mix3 = (o, l) => o.setRGB(0, 0, 0).add(tmp.copy(l[0]).multiplyScalar(nt)).add(tmp.copy(l[1]).multiplyScalar(cl)).add(tmp.copy(l[2]).multiplyScalar(dy));
  mix3(dome.userData.u.a.value, SKY.map((x) => x[0])); mix3(dome.userData.u.b.value, SKY.map((x) => x[1])); mix3(key.color, KEY); key.intensity = nt * 1.5 + cl * 3 + dy * 3.4; hemi.intensity = nt * 0.75 + cl * 1.25 + dy * 1.45; r.toneMappingExposure = 1.05 + 0.2 * cl;
  M.glass.emissiveIntensity = nt * 1.1; M.glass.color.copy(GL[1]).lerp(GL[0], nt); glow.forEach((l) => (l.intensity = nt * 9)); document.body.classList.toggle('night', nt > 0.5);
  const ga = ss(0.15, 1, m('garden')); garden.visible = ga > 0.02; garden.scale.setScalar(Math.max(0.001, ga)); U.uFix.value.setScalar(dy > 0 ? 1 : 0); U.uEau.value = U.uSob.value = dy > 0 ? 1 : 0;
  const ai = m('air'); G.blower.visible = ai > 0.05; G.door.visible = ai <= 0.05; G.blower.scale.setScalar(1); G.fan.rotation.z = t * 14; M.cloth.userData.u.uAcc.value = M.dk.userData.u.uAcc.value = 1;
  air.visible = ai > 0.05; if (air.visible) { for (let k = 0; k < NA; k++) { const q = rnd[k]; const u = (q[0] + t * (0.28 + q[1] * 0.2)) % 1; let s;
    if (k < 330) { const l = leaks[k % 5], side = k % 2 ? 1 : -1, ex = l[0] + side * 0.56 * (k % 3 ? 1 : q[2]), ey = l[1] + (k % 3 ? (q[2] - 0.5) * 1.35 : 0.68); const d = 1 - u; o.position.set(ex + (q[3] - 0.5) * 2.6 * d * d, ey + (q[1] - 0.5) * 1.6 * d * d, 3.45 + d * d * 4.2); s = 0.034 * Math.sin(Math.PI * Math.min(1, u * 1.02)) + 0.008; }
    else { const an = q[1] * 6.283 + u * 3, rad = 0.12 + q[2] * 0.25 + u * 0.75; o.position.set(Math.cos(an) * rad, 0.75 + Math.sin(an) * rad * 0.7 + u * 0.4, 3.6 + u * 4.6); s = 0.045 * (1 - u) + 0.006; }
    o.scale.setScalar(s * ai); o.updateMatrix(); air.setMatrixAt(k, o.matrix); } air.instanceMatrix.needsUpdate = true; }
  const wa = m('water'); wat.visible = wa > 0.3; if (wat.visible) { for (let k = 0; k < NW; k++) { G.paths[k % 4].getPoint((rnd[k][0] + t * 0.13) % 1, o.position); o.scale.setScalar(0.072 * wa); o.updateMatrix(); wat.setMatrixAt(k, o.matrix); } wat.instanceMatrix.needsUpdate = true; }
  // textes et étiquettes
  steps.forEach((s, k) => { const d = P - k; const q = k === 4 ? ss(-0.45, -0.1, d) : ss(-0.45, -0.12, d) * (1 - ss(0.32, 0.58, d)); s.style.setProperty('--o', (k === 0 ? q * ss(0.6, 1.6, calm ? 9 : t) : q).toFixed(3)); s.style.setProperty('--y', calm ? 0 : (1 - q) * (d < 0 ? 24 : -24) + 'px'); s.style.visibility = q < 0.02 ? 'hidden' : 'visible'; });
  [...$('rail').children].forEach((l, k) => l.firstChild.classList.toggle('on', k === cur));
  L.forEach((l) => { const d = Math.abs(P - l.s), q = mob && l.s !== 3 ? 0 : 1 - ss(0.16, 0.36, d); l.e.style.opacity = q; if (q > 0) { v.copy(l.p).project(cam); l.e.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * Hh}px)`; } });
  // caméra thermique : au début (la maison fuit) et à la fin (elle est rénovée)
  const li = Math.abs(P - Math.round(P)) < 0.22 && Q[Math.round(P)].lens ? 1 : 0, pj = (p) => { v.set(...p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh]; };
  if (!user || now - user > 9000) [tx, ty] = pj(F[calm ? 0 : Math.floor(t / 4.2) % F.length][0]); const sp = 1 - Math.exp(-dt * (user && now - user < 9000 ? 16 : 3)); cx = calm ? tx : lerp(cx, tx, sp); cy = calm ? ty : lerp(cy, ty, sp);
  lens.style.opacity = li; lens.style.transform = `translate(${cx - lw}px,${cy - lh}px)`; const pr = r.getPixelRatio(); li ? U.uLens.value.set(cx * pr, (Hh - cy) * pr, lw * pr, lh * pr) : U.uLens.value.set(-9999, -9999, 1, 1);
  if (li && fr0++ % 6 === 0) { nd.set(cx / W * 2 - 1, 1 - cy / Hh * 2); ray.setFromCamera(nd, cam); const h = ray.intersectObjects(solids, false)[0]; let T = h ? tempAt(h.point, h.object.material.userData.kind) : -2.8; if (h && dy > 0.5) T = -3 + (T + 3) * 0.32; $('t').textContent = T.toFixed(1).replace('.', ',').replace('-', '−') + ' °C'; const n = F.find((q) => { const [x, y] = pj(q[0]); return Math.hypot(x - cx, y - cy) < (mob ? 30 : 46); }); $('cap').textContent = n ? ap(dy > 0.5 ? n[2] : n[1]) : ''; }
  r.render(S, cam);
});
