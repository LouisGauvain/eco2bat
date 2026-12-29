import { THREE, U, K, mat, buildHouse, buildGarden, makeRenderer, sun, lerp, clamp, calm, ss, ap } from './house.js';
const $ = (i) => document.getElementById(i); const view = $('view');
const r = makeRenderer($('c')); r.toneMappingExposure = 1.3; const S = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(28, 1, 1, 300);
const { H, G, M } = buildHouse(); S.add(H); const garden = buildGarden({ clear: true }); S.add(garden);
const pl = new THREE.MeshStandardMaterial({ color: '#e8ecec', roughness: 1 }); const disc = new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 0.5, 120), pl); disc.position.set(1.8, -0.26, 1); disc.receiveShadow = true; S.add(disc);
const hemi = new THREE.HemisphereLight('#ffffff', '#aebbc0', 1.25); S.add(hemi); const key = sun(S, '#fff3e2', 3.3, [-19, 20, 17], { size: 19 });
const A = [new THREE.Color('#dbe4e7'), new THREE.Color('#cfe3ea')];
G.insul.visible = true; G.pipes.visible = true; G.blower.visible = true;
/* particules : air et eau */
const dot = new THREE.SphereGeometry(1, 8, 6); const mkP = (n, c) => { const m = new THREE.InstancedMesh(dot, new THREE.MeshBasicMaterial({ color: c, transparent: true }), n); m.frustumCulled = false; S.add(m); return m; };
const NA = 520, air = mkP(NA, '#1273c4'), NW = 90, wat = mkP(NW, '#d8f0ff'); const o = new THREE.Object3D();
const rnd = Array.from({ length: NA }, (_, i) => [0, 1, 2, 3].map((k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); }));
const leaks = [[-3.4, 4.45], [0, 4.45], [3.2, 4.45], [-3.4, 1.55], [3.2, 1.55]];
/* étapes : caméra, cible, et réglages */
const Q = [
  { n: 'Accueil', c: [-17, 10, 33], t: [1.6, 3.2, 0] },
  { n: 'Toiture', c: [-15, 17, 23], t: [0.6, 5.6, 0], roof: 1 },
  { n: 'Intérieur', c: [2, 7.5, 29], t: [2, 3.4, 0], front: 1, heat: 1, roof: 0.0 },
  { n: 'Infrarouge', c: [-16, 6, 25], t: [1.4, 3.6, 0], th: 1 },
  { n: "Étanchéité", c: [-8, 4.2, 23], t: [0, 3.1, 1], air: 1 },
  { n: 'Eau', c: [5, 8.5, 27], t: [2.4, 3.2, -0.6], front: 1, water: 1 },
  { n: 'Chez vous', c: [-15, 6.5, 31], t: [1.8, 3.2, 0], color: 1 },
];
const L = [
  [1, [2.2, 7.3, 1.6], 'Isolant sous toiture'], [1, [-2.2, 10.2, 2], 'Tuiles et support'],
  [2, [-3.4, 0.7, 2.8], 'Radiateurs'], [2, [2.9, 2.2, -2.6], 'Équipements'], [2, [9.1, 1.6, -1], "Ballon d'eau chaude"],
  [3, [3.6, 3.02, 3.5], 'Pont thermique du plancher'], [3, [-1.4, 7.1, 1.8], 'Toiture peu isolée'],
  [4, [0.5, 1.1, 3.7], 'Porte soufflante'], [4, [3.9, 4.7, 3.7], "Entrée d'air"],
  [5, [9.1, 1.9, -1], "Ballon d'eau chaude"], [5, [3.4, 1.15, -2.4], 'Cuisine'], [5, [3.4, 4, -2.4], 'Salle de bains'],
].map(([s, p, t]) => { const e = document.createElement('div'); e.className = t.startsWith('Ballon') || t.startsWith('Pont') ? 'lab l' : 'lab'; e.innerHTML = `<span>${ap(t)}</span>`; $('labs').append(e); return { s, p: new THREE.Vector3(...p), e }; });
const steps = [...document.querySelectorAll('.step')];
Q.forEach((q, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = ap(q.n); b.setAttribute('aria-label', ap(q.n)); b.onclick = () => scrollTo({ top: steps[i].offsetTop + $('steps').offsetTop + (i && i < 6 ? innerHeight * 0.25 : 0) }); li.append(b); $('rail').append(li); });
let W, Hh, mob; function size() { W = view.clientWidth; Hh = view.clientHeight; mob = W < 860; r.setSize(W, Hh, false); cam.aspect = W / Hh; cam.fov = mob ? 50 : 28; mob ? cam.setViewOffset(W, Hh, 0, Hh * 0.17, W, Hh) : cam.setViewOffset(W, Hh, -W * 0.2, -Hh * 0.005, W, Hh); }
addEventListener('resize', size); size();
const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let P = 0, vis = true, t0 = 0, prev = 0; new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(view);
const g = (i, k) => Q[i][k] || 0;
r.setAnimationLoop((now) => {
  if (!vis) return; t0 ||= now; const t = (now - t0) / 1000, dt = Math.min(0.05, t - prev); prev = t; U.uTime.value = t;
  // position dans la visite
  const raw = clamp(scrollY / (innerHeight * 1.5), 0, 6); P = calm ? Math.round(raw) : lerp(P, raw, 1 - Math.exp(-dt * 7)); 
  const i = Math.min(5, Math.floor(P)), f = ss(0.3, 0.95, P - i), m = (k) => lerp(g(i, k), g(i + 1, k), f); const cur = f > 0.5 ? i + 1 : i;
  const up = (s, d) => (calm ? 1 : 1 - Math.pow(1 - clamp((t - s) / d), 4)); // assemblage à l'arrivée
  a.set(...Q[i].c).lerp(b.set(...Q[i + 1].c), f); a.sub(b.set(1.5, 3, 0)).multiplyScalar(mob ? 1.45 : 1.24).add(b); cam.position.copy(a); cam.position.x += calm ? 0 : Math.sin(t * 0.25) * 0.5; cam.position.applyAxisAngle(b.set(0, 1, 0), (1 - up(0, 3.4)) * -0.9);
  a.set(...Q[i].t).lerp(b.set(...Q[i + 1].t), f); cam.lookAt(a); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e1 = up(0.2, 1.5), e2 = up(0.9, 1.5), e3 = up(1.5, 1.7);
  G.shell.scale.y = G.inside.scale.y = Math.max(0.001, e1); G.pipes.scale.y = Math.max(0.001, e1);
  const fr = m('front') + (1 - e2); G.front.position.set(0, -ss(0.15, 1, fr) * 9.5, fr * 5.5); G.front.visible = fr < 0.985; 
  const rl = m('roof'); G.roofMain.position.y = rl * 3.1 + (1 - e3) * 16; G.roofWing.position.y = rl * 1.4 + (1 - e3) * 13; G.insul.position.y = rl * 0.35; G.insul.visible = rl > 0.02 && e3 > 0.9;
  const th = m('th'), col = m('color'); U.uThermal.value = 0; U.uClay.value = 1 - col; M.heater.userData.u.uAcc.value = m('heat'); M.water.userData.u.uAcc.value = m('water'); M.boiler.userData.u.uAcc.value = Math.max(m('heat') * 0.0, m('water'));
  U.uSplit.value = th > 0.005 ? r.domElement.width * (1 - th * 1.02) : 1e6; G.pipes.visible = m('water') > 0.02; M.insul.userData.u.uAccC.value.set('#e5b52c'); M.insul.userData.u.uAcc.value = rl;
  S.background = new THREE.Color().copy(A[0]).lerp(A[1], col); r.toneMappingExposure = 1.3 - 0.28 * col; pl.color.set('#e8ecec').lerp(b.set(0, 0, 0) && new THREE.Color('#a9a983'), col);
  garden.visible = col > 0.02; garden.scale.y = Math.max(0.001, ss(0.1, 1, col)); key.color.set('#fff3e2').lerp(new THREE.Color('#ffd9a0'), col);
  const ai = m('air'); G.blower.visible = ai > 0.05; G.door.visible = ai <= 0.05; G.blower.scale.setScalar(1); G.fan.rotation.z = t * 14; M.cloth.userData.u.uAcc.value = M.dk.userData.u.uAcc.value = 1;
  air.visible = ai > 0.05; if (air.visible) { for (let k = 0; k < NA; k++) { const q = rnd[k]; const u = (q[0] + t * (0.28 + q[1] * 0.2)) % 1; let s;
    if (k < 330) { const l = leaks[k % 5], side = k % 2 ? 1 : -1, ex = l[0] + side * 0.56 * (k % 3 ? 1 : q[2]), ey = l[1] + (k % 3 ? (q[2] - 0.5) * 1.35 : 0.68); const d = 1 - u; o.position.set(ex + (q[3] - 0.5) * 2.6 * d * d, ey + (q[1] - 0.5) * 1.6 * d * d, 3.45 + d * d * 4.2); s = 0.034 * Math.sin(Math.PI * Math.min(1, u * 1.02)) + 0.008; }
    else { const an = q[1] * 6.283 + u * 3, rad = 0.12 + q[2] * 0.25 + u * 0.75; o.position.set(Math.cos(an) * rad, 0.75 + Math.sin(an) * rad * 0.7 + u * 0.4, 3.6 + u * 4.6); s = 0.045 * (1 - u) + 0.006; }
    o.scale.setScalar(s * ai); o.updateMatrix(); air.setMatrixAt(k, o.matrix); } air.instanceMatrix.needsUpdate = true; }
  const wa = m('water'); wat.visible = wa > 0.3; if (wat.visible) { for (let k = 0; k < NW; k++) { G.paths[k % 4].getPoint((rnd[k][0] + t * 0.13) % 1, o.position); o.scale.setScalar(0.072 * wa); o.updateMatrix(); wat.setMatrixAt(k, o.matrix); } wat.instanceMatrix.needsUpdate = true; }
  // textes et étiquettes
  steps.forEach((s, k) => { const d = P - k; const q = k === 6 ? ss(-0.45, -0.1, d) : ss(-0.45, -0.12, d) * (1 - ss(0.32, 0.58, d)); s.style.setProperty('--o', (k === 0 ? q * ss(0.6, 1.6, calm ? 9 : t) : q).toFixed(3)); s.style.setProperty('--y', calm ? 0 : (1 - q) * (d < 0 ? 24 : -24) + 'px'); s.style.visibility = q < 0.02 ? 'hidden' : 'visible'; });
  [...$('rail').children].forEach((l, k) => l.firstChild.classList.toggle('on', k === cur));
  L.forEach((l) => { const d = Math.abs(P - l.s), q = mob && l.s !== 4 ? 0 : 1 - ss(0.16, 0.36, d); l.e.style.opacity = q; if (q > 0) { v.copy(l.p).project(cam); l.e.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * Hh}px)`; } });
  r.render(S, cam);
});
