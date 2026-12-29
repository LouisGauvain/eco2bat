import { THREE, U, buildHouse, buildGarden, buildHorizon, makeRenderer, sun, lerp, clamp, calm, ss, ap } from './house.js';
const $ = (i) => document.getElementById(i); const view = $('view'), f = $('f');
const r = makeRenderer($('c')); r.toneMappingExposure = 0.92; const S = new THREE.Scene(); S.fog = new THREE.Fog('#c4dbe4', 70, 520); const cam = new THREE.PerspectiveCamera(33, 1, 0.5, 900);
const { H, G, M } = buildHouse(); S.add(H, buildGarden(), buildHorizon({ top: '#4b8fc0', mid: '#9cc7de', low: '#e4eef0', sea: '#3f86ab', hill: ['#8a9a8c', '#a3b5b8'], land: '#a9a27a' }));
S.add(new THREE.HemisphereLight('#dcecff', '#a8977a', 1.9)); sun(S, '#fff0d2', 3.3, [-16, 22, 24]);
const V = {}; ['temp', 'eau', 'toit', 'murs', 'fen', 'air', 'pv', 'pluie'].forEach((k) => (V[k] = 0));
const old = { sh: new THREE.Color('#978d7c'), fr: new THREE.Color('#c9bda4') }, neu = { sh: new THREE.Color('#4d8794'), fr: new THREE.Color('#fbf8f0') };
let W, Hh, cut = 0.56, ct = 0.56, vis = true, t0 = 0, prev = 0, drag = false, touched = false, yaw = 0;
function size() { W = view.clientWidth; Hh = view.clientHeight; r.setSize(W, Hh, false); cam.aspect = W / Hh; cam.fov = clamp(33 * 1.12 / Math.min(1.12, W / Hh), 33, 60); cam.setViewOffset(W, Hh, 0, -Hh * 0.075, W, Hh); } addEventListener('resize', size); size();
const mv = (e) => { const b = view.getBoundingClientRect(); ct = clamp((e.clientX - b.left) / W, 0.03, 0.97); touched = true; };
$('cut').addEventListener('pointerdown', (e) => { drag = true; e.target.closest('.cut').setPointerCapture(e.pointerId); }); $('cut').addEventListener('pointermove', (e) => drag && mv(e)); ['pointerup', 'pointercancel'].forEach((n) => $('cut').addEventListener(n, () => (drag = false)));
$('cut').addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key]; if (d) { ct = clamp(ct + d, 0.03, 0.97); touched = true; e.preventDefault(); } });
new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(view);
/* éventail négaWatt */
const O = [14, 116], Rr = 232, pt = (a, R = Rr) => [O[0] + Math.cos(a) * R, O[1] - Math.sin(a) * R]; const d2 = Math.PI / 180;
const wedge = (a, b) => { const [x, y] = pt(a), [X, Y] = pt(b); return `M${O}L${x},${y}A${Rr},${Rr} 0 0 1 ${X},${Y}Z`; };
function fan() { let a = 24; const step = (k) => { const b = a - k; const s = wedge(a * d2, b * d2); a = b; return s; };
  $('w1').setAttribute('d', step(4.5 * (V.temp + V.eau))); $('w2').setAttribute('d', step(3.9 * (V.toit + V.murs + V.fen + V.air))); $('w3').setAttribute('d', step(4.5 * (V.pv + V.pluie)));
  const p = pt(24 * d2, 246), q = pt(a * d2, 246); $('l0').setAttribute('d', `M${O}L${p}`); $('l1').setAttribute('d', `M${O}L${q}`); $('x0').setAttribute('x', p[0] + 9); $('x0').setAttribute('y', p[1] + 5); $('x1').setAttribute('x', q[0] + 9); $('x1').setAttribute('y', Math.max(q[1] + 5, p[1] + 25)); }
const wait = 1.5;
r.setAnimationLoop((now) => {
  if (!vis) return; t0 ||= now; const t = (now - t0) / 1000, dt = Math.min(0.05, t - prev); prev = t; U.uTime.value = t;
  for (const k in V) { const g = f.elements[k].checked ? 1 : 0; V[k] = calm ? g : clamp(V[k] + Math.sign(g - V[k]) * Math.min(Math.abs(g - V[k]), dt / wait)); }
  // isolation du toit : les tuiles se soulèvent, l'isolant glisse, tout se repose
  const q = V.toit, l = ss(0, 0.35, q) * (1 - ss(0.68, 1, q)); G.roofMain.position.y = l * 1.7 + 0.3 * ss(0.68, 1, q); G.solar.position.y = G.roofMain.position.y + (1 - ss(0, 1, V.pv)) * 7; G.insul.visible = q > 0.2; G.insul.position.x = -(1 - ss(0.25, 0.65, q)) * 13; G.insul.position.y = 0.2 * ss(0.2, 1, q);
  G.solar.visible = V.pv > 0.01; G.tank.visible = V.pluie > 0.01; G.tank.position.y = (1 - ss(0, 1, V.pluie)) * -2.2;
  U.uSweep.value = V.murs * 9.5 - 0.6; M.shutter.color.copy(old.sh).lerp(neu.sh, V.fen); M.frame.color.copy(old.fr).lerp(neu.fr, V.fen); M.door.color.copy(old.sh).lerp(neu.sh, V.air).multiplyScalar(0.75);
  U.uFix.value.set(ss(0.5, 1, V.toit), V.murs, V.fen, V.air); U.uSob.value = V.temp; U.uEau.value = V.eau; fan();
  if (!touched && !calm) ct = t < 1 ? 1 : 0.56 + 0.1 * Math.sin(t * 0.5); if (t < 1 && !calm && !touched) cut = 1; cut = lerp(cut, ct, drag || calm ? 1 : 1 - Math.exp(-dt * 3)); 
  U.uSplit.value = r.domElement.width * cut; $('cut').style.left = cut * W + 'px'; $('cut').setAttribute('aria-valuenow', Math.round(cut * 100)); $('ta').style.left = cut * W - $('ta').offsetWidth - 22 + 'px'; $('tb').style.left = cut * W + 22 + 'px';
  const en = calm ? 1 : 1 - Math.pow(1 - clamp(t / 2.6), 4); const an = -0.42 + (1 - en) * -0.5 + (calm ? 0 : Math.sin(t * 0.18) * 0.03), R = 32; cam.position.set(1.8 + Math.sin(an) * R, 6 + (1 - en) * 6, Math.cos(an) * R); cam.lookAt(2, 3.7, 0); r.render(S, cam);
});
$('send').onclick = () => { const c = [...f.querySelectorAll('input:checked')].map((i) => '- ' + i.parentElement.textContent.trim()); $('msg').value = ap("Bonjour,\nJ'aimerais votre avis sur mon bâtiment." + (c.length ? '\nLes gestes qui m’intéressent :\n' + c.join('\n') : '')); $('d').showModal(); };
