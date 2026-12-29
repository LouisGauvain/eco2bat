import * as THREE from 'three';
export { THREE };

/* ---------- uniforms partagés ---------- */
export const U = {
  uTime: { value: 0 }, uLens: { value: new THREE.Vector4(-9999, -9999, 1, 1) }, uSplit: { value: 1e6 },
  uThermal: { value: 0 }, uClay: { value: 0 }, uFix: { value: new THREE.Vector4(0, 0, 0, 0) }, uSob: { value: 0 }, uEau: { value: 0 },
  uSweep: { value: -1 }, uHot: { value: [] },
};
export const HOT = [ // x,y,z,rayon : points chauds
  [0, 0.05, 3.7, 0.75], [-1.75, 0.5, 3.6, 0.7], [1.75, 0.5, 3.6, 0.7], [9.25, 1.5, 2.6, 0.65], [2.6, 8.3, -0.6, 0.9],
];
U.uHot.value = HOT.map((h) => new THREE.Vector4(...h));
export const K = { ground: 0, wall: 1, roof: 2, glass: 3, frame: 4, veg: 5, inside: 6, sky: 7, cold: 8 };

const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .55*vn(p)+.3*vn(p*2.1+3.)+.15*vn(p*4.3+7.);}
vec3 iron(float t){t=clamp(t,0.,1.);
vec3 c=mix(vec3(.02,.02,.11),vec3(.21,.05,.45),smoothstep(0.,.22,t));
c=mix(c,vec3(.68,.09,.46),smoothstep(.2,.42,t));c=mix(c,vec3(.94,.33,.16),smoothstep(.4,.6,t));
c=mix(c,vec3(1.,.72,.12),smoothstep(.58,.78,t));return mix(c,vec3(1.,.98,.82),smoothstep(.78,1.,t));}
`;
const FRAG = `
uniform float uTime,uSplit,uThermal,uClay,uSob,uEau,uSweep,uKind,uAcc,uNoise;uniform vec4 uLens,uFix;uniform vec4 uHot[5];uniform vec3 uAccC;
varying vec3 vWP;
${NOISE}
float heat(vec3 p,float lum){
 float n=fbm(p*.8),t=.1;
 if(uKind<.5)t=.13+.09*n+.1*exp(-max(length(max(abs(p.xz-vec2(2.5,0.))-vec2(7.5,3.5),0.)),0.)*1.3);
 else if(uKind<1.5){t=.31+.12*n+.26*exp(-pow((p.y-3.0)/.17,2.))*step(p.x,5.2)+.12*exp(-pow((p.y-.05)/.3,2.));t=mix(t,.19+.05*n,uFix.y);}
 else if(uKind<2.5){t=.56+.24*n+.07*sin(p.x*7.);t=mix(t,.13+.07*n,uFix.x);}
 else if(uKind<3.5)t=mix(.8+.08*n,.36,uFix.z);
 else if(uKind<4.5)t=mix(.5,.25,uFix.z);
 else if(uKind<5.5)t=.07+.1*n;
 else if(uKind<6.5)t=.74+.1*n;
 else if(uKind<7.5)t=.015+.05*n;
 else t=.12;
 if(uKind<5.5&&uKind>-.5){for(int i=0;i<5;i++){vec3 d=p-uHot[i].xyz;float f=i==0?uFix.w:(i==4?uFix.x:(i==3?uEau:uFix.y));
 t+=.5*(1.-f)*exp(-dot(d,d)/(uHot[i].w*uHot[i].w));}}
 if(uKind>.5&&uKind<4.5)t*=1.-.16*uSob;
 return t+(lum-.4)*.07;}
`;
export function mat(kind, color, o = {}) {
  const { acc, noise = 0.1, double, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, side: double ? THREE.DoubleSide : THREE.FrontSide, ...rest });
  const own = { uKind: { value: kind }, uAcc: { value: 0 }, uAccC: { value: new THREE.Color(acc || '#379e32') }, uNoise: { value: noise } };
  m.userData.u = own; m.userData.kind = kind;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wpp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wpp=instanceMatrix*wpp;
      #endif
      vWP=(modelMatrix*wpp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG)
      .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=1.-uNoise+2.*uNoise*fbm(vWP*vec3(1.6,1.1,1.6));
      if(uKind>.5&&uKind<1.5){float sw=smoothstep(uSweep-.25,uSweep,vWP.y+.25*vn(vWP*2.));diffuseColor.rgb=mix(vec3(.93,.88,.78),diffuseColor.rgb,sw);}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.87,.87),uClay);
      diffuseColor.rgb=mix(diffuseColor.rgb,uAccC,uAcc);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-uClay;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      vec2 q=abs(gl_FragCoord.xy-uLens.xy)-uLens.zw;
      float mk=max(uThermal,max(step(max(q.x,q.y),0.),step(uSplit,gl_FragCoord.x)));
      if(mk>.001){float lum=dot(gl_FragColor.rgb,vec3(.3,.6,.1));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,iron(heat(vWP,lum)),mk);}`);
  };
  return m;
}
/* même modèle côté JS, pour afficher une température */
export function tempAt(p, kind) {
  let t = [0.17, 0.36, 0.67, 0.84, 0.5, 0.11, 0.78, 0.03, 0.12][kind] ?? 0.1;
  if (kind === 1) t += 0.26 * Math.exp(-(((p.y - 3) / 0.17) ** 2));
  if (kind < 5) HOT.forEach((h) => { t += 0.5 * Math.exp(-((p.x - h[0]) ** 2 + (p.y - h[1]) ** 2 + (p.z - h[2]) ** 2) / h[3] ** 2); });
  return -3 + 24 * Math.min(1, t);
}

/* ---------- petites briques ---------- */
let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + (b - a) * R();
function box(g, m, w, h, d, x, y, z) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z);
  b.castShadow = b.receiveShadow = true; g.add(b); return b;
}
function wall(g, m, pts, holes, t) {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  holes.forEach(([x, y, w, h]) => { const q = new THREE.Path(); q.moveTo(x - w / 2, y); q.lineTo(x - w / 2, y + h); q.lineTo(x + w / 2, y + h); q.lineTo(x + w / 2, y); q.closePath(); s.holes.push(q); });
  const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }), m);
  e.castShadow = e.receiveShadow = true; g.add(e); return e;
}
const rect = (x0, x1, h) => [[x0, 0], [x1, 0], [x1, h], [x0, h]];
function inst(g, geo, m, list, colors) {
  const I = new THREE.InstancedMesh(geo, m, list.length); const o = new THREE.Object3D(); const c = new THREE.Color();
  list.forEach((l, i) => { o.position.set(...l.p); o.rotation.set(...(l.r || [0, 0, 0])); o.scale.set(...(l.s || [1, 1, 1])); o.updateMatrix(); I.setMatrixAt(i, o.matrix); if (colors) { c.set(colors[Math.floor(R() * colors.length)]).multiplyScalar(rr(0.88, 1.1)); I.setColorAt(i, c); } });
  I.castShadow = I.receiveShadow = true; I.frustumCulled = false; g.add(I); return I;
}

/* ---------- la maison ---------- */
export function buildHouse({ lit = 0 } = {}) {
  seed = 7;
  const H = new THREE.Group(); const G = {}; const M = {};
  for (const k of ['base', 'shell', 'front', 'roof', 'inside', 'pipes', 'blower', 'insul', 'solar', 'tank']) { G[k] = new THREE.Group(); H.add(G[k]); }
  M.wall = mat(K.wall, '#f7f1e6', { noise: 0.015 }); M.trim = mat(K.wall, '#d9cdb8', { noise: 0.02 }); M.rock = mat(K.wall, '#ffffff', { noise: 0.05 }); M.oak = mat(K.frame, '#b98a5a', { noise: 0.05 });
  M.slab = mat(K.roof, '#6d645c', { noise: 0.02 }); M.tile = mat(K.roof, '#ffffff', { noise: 0.03 });
  M.glass = mat(K.glass, lit ? '#ffcf8a' : '#5d7480', { roughness: 0.12, metalness: lit ? 0 : 0.35, emissive: lit ? '#ff9d3c' : '#000', emissiveIntensity: lit, noise: 0.05 });
  M.frame = mat(K.frame, '#3a3733', { noise: 0, roughness: 0.5 }); M.stone = mat(K.ground, '#c9bda6', { noise: 0.2 });
  M.in = mat(K.inside, '#e9e4da', { noise: 0.03 }); M.furn = mat(K.inside, '#a98a66', { noise: 0.05 }); M.soft = mat(K.inside, '#7d9aa3', { noise: 0.05 });
  M.heater = mat(K.inside, '#f4f4f2', { acc: '#e8622c', noise: 0 }); M.water = mat(K.inside, '#0a6fc2', { acc: '#0a7bdc', noise: 0, roughness: 0.4 });
  M.insul = mat(K.cold, '#e9c64d', { noise: 0.12 });

  const T = 0.35, hM = 6, rM = 8.1, hW = 3.15;
  // baies : menuiserie fine en retrait, volet coulissant à lames verticales
  function win(g, x, y, z, w, h, { side = 0, rot = 0, bays = 2 } = {}) {
    const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = rot; g.add(q); const f = 0.05, Z = -0.24;
    const gl = box(q, M.glass, w, h, 0.02, 0, h / 2, Z - 0.02); gl.castShadow = false;
    box(q, M.frame, w, f, 0.07, 0, f / 2, Z); box(q, M.frame, w, f, 0.07, 0, h - f / 2, Z);
    for (let k = 0; k <= bays; k++) box(q, M.frame, f, h, 0.07, -w / 2 + f / 2 + (k * (w - f)) / bays, h / 2, Z);
    if (y > 0.3) box(q, M.trim, w + 0.08, 0.05, 0.34, 0, -0.02, -0.12);
    if (side) slats(q, side * (w * 0.75 + 0.06), 0, 0.06, w / 2, h);
  }
  function slats(g, x, y, z, w, h) {
    const n = Math.round(w / 0.085), l = []; for (let k = 0; k < n; k++) l.push({ p: [x - w / 2 + ((k + 0.5) * w) / n, y + h / 2, z] });
    inst(g, new THREE.BoxGeometry(0.05, h - 0.06, 0.035), M.oak, l); [0.03, h - 0.03].forEach((a) => box(g, M.oak, w, 0.05, 0.05, x, y + a, z)); box(g, M.frame, w * 2.1, 0.025, 0.03, x - Math.sign(x) * w * 0.55, y + h + 0.05, z);
  }
  const wF = [[-3.2, 0.06, 1.7, 2.35, -1], [3.2, 0.06, 1.7, 2.35, 1], [-3.2, 3.85, 1.15, 1.5, -1], [0, 3.85, 1.15, 1.5, 1], [3.2, 3.85, 1.15, 1.5, 1]];
  const front = wall(G.front, M.wall, rect(-5, 5, hM), [...wF.map((w) => w.slice(0, 4)), [0, 0.02, 1.25, 2.4]], T); front.position.z = 3.5 - T;
  wF.forEach(([x, y, w, h, side]) => win(G.front, x, y, 3.5, w, h, { side }));
  const D = new THREE.Group(); G.front.add(D); G.door = D; M.door = M.oak;
  box(D, M.frame, 1.24, 2.4, 0.04, 0, 1.2, 3.24); { const l = []; for (let k = 0; k < 13; k++) l.push({ p: [-0.555 + k * 0.0925, 1.2, 3.28] }); inst(D, new THREE.BoxGeometry(0.078, 2.34, 0.04), M.oak, l); } box(D, M.frame, 0.035, 0.9, 0.05, 0.46, 1.2, 3.35);
  box(G.front, M.frame, 1.9, 0.06, 1.0, 0, 2.62, 3.98);
  const back = wall(G.shell, M.wall, rect(-5, 5, hM), [[-3, 3.85, 1.15, 1.5], [3, 3.85, 1.15, 1.5]], T); back.position.z = -3.5;
  [-3, 3].forEach((x) => win(G.shell, x, 3.85, -3.5, 1.15, 1.5, { rot: Math.PI }));
  const gable = [[-3.5, 0], [3.5, 0], [3.5, hM], [0, rM - 0.1], [-3.5, hM]];
  const L = wall(G.shell, M.wall, gable, [[0, 3.85, 0.7, 2.3], [0, 0.06, 2.6, 2.35]], T); L.rotation.y = -Math.PI / 2; L.position.x = -5 + T;
  win(G.shell, -5, 3.85, 0, 0.7, 2.3, { rot: -Math.PI / 2, bays: 1 }); win(G.shell, -5, 0.06, 0, 2.6, 2.35, { rot: -Math.PI / 2, bays: 3 });
  const RG = wall(G.shell, M.wall, gable, [], T); RG.rotation.y = -Math.PI / 2; RG.position.x = 5;
  // extension : pierre sèche, grande baie, toit plat
  const wf = wall(G.front, M.trim, rect(5, 10.6, hW), [[6.95, 0.06, 3.3, 2.7]], T); wf.position.z = 2.5 - T; win(G.front, 6.95, 0.06, 2.5, 3.3, 2.7, { bays: 3 });
  const wb = wall(G.shell, M.trim, rect(5, 10.6, hW), [], T); wb.position.z = -2.5;
  const wr = wall(G.shell, M.trim, rect(-2.5, 2.5, hW), [], T); wr.rotation.y = -Math.PI / 2; wr.position.x = 10.6;
  const cladding = (g, a0, a1, put) => { const l = []; const rows = 17, h = hW / rows; for (let j = 0; j < rows; j++) { let a = a0; while (a < a1 - 0.01) { let w = rr(0.28, 0.72); if (a1 - a - w < 0.25) w = a1 - a; l.push(put(a + w / 2, (j + 0.5) * h, w - 0.012, h - 0.012, rr(0.05, 0.075))); a += w; } } inst(g, new THREE.BoxGeometry(1, 1, 1), M.rock, l, ['#d3c6ae', '#cbbda4', '#dacfb9', '#c6b89f']); };
  cladding(G.front, 8.62, 10.65, (a, y, w, h, d) => ({ p: [a, y, 2.5 + d / 2], s: [w, h, d] })); cladding(G.front, 5.0, 5.28, (a, y, w, h, d) => ({ p: [a, y, 2.5 + d / 2], s: [w, h, d] }));
  cladding(G.shell, -2.5, 2.5, (a, y, w, h, d) => ({ p: [10.6 + d / 2, y, a], s: [d, h, w] }));
  // tuyau d'eau chaude extérieur (aile)
  const cyl = (g, m, r, h, x, y, z) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; g.add(c); return c; };

  // --- toitures : support, tuiles canal posées une à une
  function roof(x0, x1, half, y0, y1, g) {
    const rise = y1 - y0, over = 0.28, a = Math.atan2(rise, half), len = Math.hypot(rise, half) + over / Math.cos(a);
    const tiles = [];
    [1, -1].forEach((s) => {
      const q = new THREE.Group(); g.add(q); const cy = y1 - (Math.sin(a) * len) / 2, cz = s * ((Math.cos(a) * len) / 2);
      const b = box(q, M.slab, x1 - x0, 0.09, len, (x0 + x1) / 2, cy, cz); b.rotation.x = s * a; b.userData.label = 'Toiture';
      const n = Math.round((x1 - x0) / 0.215), rows = Math.round(len / 0.36);
      for (let i = 0; i <= n; i++) for (let j = 0; j < rows; j++) {
        const d = (j + 0.5) * (len / rows);
        tiles.push({ p: [x0 + (i * (x1 - x0)) / n , y1 - Math.sin(a) * d + 0.085 * Math.cos(a) , s * (Math.cos(a) * d + 0.085 * Math.sin(a))], r: [s * a - s * 0.045, 0, 0] });
      }
    });
    const t = new THREE.CylinderGeometry(0.1, 0.09, 0.42, 10, 1, true, -Math.PI / 2, Math.PI); t.rotateX(Math.PI / 2); 
    // demi-cylindre bombé vers le haut
    t.computeBoundingBox(); if (t.boundingBox.max.y < 0.05) t.rotateZ(Math.PI);
    M.tile.side = THREE.DoubleSide;
    inst(g, t, M.tile, tiles, ['#c58a68', '#c18564', '#c98f6d']);
    const ridge = []; for (let i = 0; i < (x1 - x0) / 0.42; i++) ridge.push({ p: [x0 + 0.21 + i * 0.42, y1 + 0.07, 0], r: [0, Math.PI / 2, 0], s: [1.35, 1.35, 1] });
    inst(g, t, M.tile, ridge, ['#c58a68']);
    [1, -1].forEach((s) => box(g, M.frame, x1 - x0, 0.11, 0.1, (x0 + x1) / 2, y1 - Math.sin(a) * len + 0.02, s * (Math.cos(a) * len + 0.03)));
    return { a, len };
  }
  G.roofMain = new THREE.Group(); G.roofWing = new THREE.Group(); G.roof.add(G.roofMain, G.roofWing);
  const rm = roof(-5.12, 5.12, 3.5, hM, rM, G.roofMain); box(G.roofWing, M.trim, 6.1, 0.2, 6.2, 8.03, hW + 0.1, 0.35); box(G.roofWing, M.frame, 6.14, 0.05, 6.24, 8.03, hW + 0.22, 0.35);
  box(G.roofMain, M.wall, 0.62, 1.55, 0.62, 2.6, 7.95, -0.6); box(G.roofMain, M.frame, 0.74, 0.05, 0.74, 2.6, 8.82, -0.6);
  // isolant de toiture (glisse sous les tuiles)
  [1, -1].forEach((s) => { const b = box(G.insul, M.insul, 9.9, 0.26, rm.len - 0.6, 0, rM - Math.sin(rm.a) * (rm.len - 0.6) / 2 - 0.06, s * Math.cos(rm.a) * (rm.len - 0.6) / 2); b.rotation.x = s * rm.a; });
  G.insul.visible = false;
  // panneaux solaires
  const pv = mat(K.cold, '#16283d', { roughness: 0.18, metalness: 0.5, noise: 0.02 }), pf = mat(K.cold, '#9fb2bd', { roughness: 0.4 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
    const d = 0.95 + j * 1.68, q = new THREE.Group(); q.position.set(-4 + i * 1.06, rM - Math.sin(rm.a) * d + 0.3, Math.cos(rm.a) * d + 0.13); q.rotation.x = rm.a;
    box(q, pf, 1.02, 0.05, 1.62, 0, 0, 0); box(q, pv, 0.96, 0.02, 1.56, 0, 0.03, 0);
    for (let k = 1; k < 6; k++) box(q, pf, 0.96, 0.005, 0.012, 0, 0.042, -0.78 + k * 0.26); [-.16, .16].forEach((a) => box(q, pf, 0.012, 0.005, 1.56, a, 0.042, 0)); G.solar.add(q);
  }
  G.solar.visible = false;
  // cuve d'eau de pluie
  const tk = mat(K.cold, '#4c7f8c', { noise: 0.06 }); cyl(G.tank, tk, 0.62, 1.7, -5.85, 0.87, 2.4); cyl(G.tank, tk, 0.66, 0.1, -5.85, 1.75, 2.4);
  [0.4, 0.9, 1.4].forEach((y) => cyl(G.tank, tk, 0.65, 0.05, -5.85, y, 2.4)); cyl(G.tank, pf, 0.05, 4.4, -5.35, 3.8, 2.95); G.tank.visible = false;

  // --- intérieur
  box(G.shell, M.in, 9.3, 0.12, 6.3, 0, 0.06, 0); box(G.shell, M.in, 5.2, 0.12, 4.3, 7.65, 0.06, 0);
  const slab = box(G.shell, M.in, 9.4, 0.24, 6.4, 0, 3, 0);
  G.ceiling = box(G.shell, M.in, 9.3, 0.1, 6.3, 0, 5.92, 0);
  box(G.shell, M.in, 0.14, 2.8, 5.6, -1.1, 1.5, -0.45); box(G.shell, M.in, 0.14, 2.75, 5.6, 1.0, 4.5, -0.45);
  const I = G.inside;
  box(I, M.soft, 2.2, 0.42, 0.95, -3.2, 0.4, -1.9); box(I, M.soft, 2.2, 0.5, 0.25, -3.2, 0.75, -2.3); box(I, M.furn, 1.1, 0.08, 0.65, -3.2, 0.45, -0.4);
  box(I, M.furn, 3.1, 0.9, 0.62, 2.9, 0.57, -2.75); box(I, M.furn, 3.1, 0.7, 0.35, 2.9, 2.1, -2.95); box(I, M.furn, 1.7, 0.07, 0.95, 2.6, 0.82, 0.3);
  [[-0.7, 0], [0.7, 0]].forEach(([a]) => box(I, M.furn, 0.08, 0.7, 0.7, 2.6 + a, 0.46, 0.3)); [[-0.5, 1.05], [0.5, 1.05], [-0.5, -0.45], [0.5, -0.45]].forEach(([a, b]) => box(I, M.soft, 0.42, 0.5, 0.42, 2.6 + a, 0.36, b));
  box(I, M.furn, 1.8, 0.28, 2.1, -2.9, 3.3, -1.7); box(I, M.soft, 1.72, 0.2, 1.7, -2.9, 3.52, -1.5); box(I, M.in, 1.5, 0.14, 0.4, -2.9, 3.55, -2.5);
  box(I, M.in, 1.75, 0.56, 0.8, 3.4, 3.42, -2.6); box(I, M.in, 0.6, 0.8, 0.45, 1.7, 3.5, -2.8);
  [[-1.75, 0.5, 3], [1.75, 0.5, 3], [-3.2, 3.42, 3], [3.2, 3.42, 3]].forEach(([x, y, z]) => { for (let k = -4; k <= 4; k++) box(I, M.heater, 0.1, 0.55, 0.09, x + k * 0.12, y, z - 0.35); });
  M.boiler = mat(K.inside, '#f1f1ee', { acc: '#0a7bdc', noise: 0 }); cyl(I, M.boiler, 0.42, 1.5, 9.1, 1.1, -1.4); box(I, M.in, 0.62, 0.85, 0.6, 8.1, 0.55, -1.75); box(I, M.furn, 1.4, 0.9, 0.5, 6.4, 0.57, -1.9);
  // réseau d'eau
  G.paths = [
    [[9.1, 0.35, -1.4], [9.1, 0.2, 0.2], [5.2, 0.2, 0.2], [4.4, 0.2, -2.3], [3.4, 0.2, -2.45], [3.4, 1.1, -2.45]],
    [[4.4, 0.2, -2.3], [4.55, 1.6, -2.5], [4.55, 3.3, -2.5], [4.2, 3.9, -2.55], [3.4, 3.9, -2.55]],
    [[4.55, 3.3, -2.5], [3, 3.2, -2.1], [1.7, 3.25, -2.45], [1.7, 4, -2.55]],
    [[9.1, 1.8, -1.4], [9.1, 2.3, -1.5], [8.1, 2.3, -1.6], [8.1, 1, -1.6]],
  ].map((p) => new THREE.CatmullRomCurve3(p.map((v) => new THREE.Vector3(...v)), false, 'catmullrom', 0.08));
  G.paths.forEach((c) => { const t = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.055, 8), M.water); G.pipes.add(t); });
  G.pipes.visible = false;
  // porte soufflante : cadre, toile, ventilateur
  M.dk = null; M.cloth = mat(K.cold, '#c8372d', { noise: 0.06, acc: '#c8372d' }); const dk = (M.dk = mat(K.cold, '#2b3338', { noise: 0, acc: '#2b3338' }));
  box(G.blower, M.cloth, 1.24, 2.34, 0.04, 0, 1.19, 3.36); [-0.6, 0.6].forEach((a) => box(G.blower, dk, 0.06, 2.34, 0.1, a, 1.19, 3.38)); [0.05, 1.5, 2.32].forEach((y) => box(G.blower, dk, 1.24, 0.06, 0.1, 0, y, 3.38));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 12, 40), dk); ring.position.set(0, 0.72, 3.48); G.blower.add(ring);
  G.fan = new THREE.Group(); G.fan.position.set(0, 0.72, 3.47); G.blower.add(G.fan); for (let i = 0; i < 5; i++) { const b = box(G.fan, pf, 0.13, 0.34, 0.015, 0, 0.19, 0); const w = new THREE.Group(); w.add(b); w.rotation.z = (i * Math.PI * 2) / 5; b.rotation.y = 0.5; G.fan.add(w); }
  G.blower.visible = false;
  // traits d'architecte : visibles seulement en maquette blanche
  M.line = new THREE.LineBasicMaterial({ color: '#33434d', transparent: true, opacity: 0 }); const ms = []; H.traverse((o) => o.isMesh && !o.isInstancedMesh && /Box|Extrude/.test(o.geometry.type) && ms.push(o));
  ms.forEach((o) => o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 30), M.line)));
  return { H, G, M, slab };
}

/* ---------- végétation et abords ---------- */
export function buildGarden() {
  seed = 91; const g = new THREE.Group(); const lv = [], cy = [];
  const bark = mat(K.veg, '#7a6a58', { noise: 0.06 }), core = mat(K.veg, '#7f8f70', { noise: 0.05 }), dark = mat(K.veg, '#2f4a3a', { noise: 0.05 });
  const olive = (x, z, s) => { [[-0.16, 0.2], [0.14, -0.16]].forEach(([a, b]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.12 * s, 2 * s, 10), bark); c.position.set(x + a * s, s, z); c.rotation.z = b; c.castShadow = true; g.add(c); });
    [[0, 2.7, 0, 0.95], [-0.75, 2.35, 0.1, 0.66], [0.75, 2.4, -0.1, 0.7], [0.1, 2.35, 0.65, 0.62]].forEach(([a, b, c, r]) => { r *= s; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.95, 4), core); m.position.set(x + a * s, b * s, z + c * s); m.castShadow = m.receiveShadow = true; g.add(m);
      for (let i = 0; i < 1500; i++) { const u = rr(-1, 1), t = rr(0, 6.283), q = Math.sqrt(1 - u * u), d = r * rr(0.94, 1.05); lv.push({ p: [x + a * s + q * Math.cos(t) * d, b * s + u * d, z + c * s + q * Math.sin(t) * d], r: [rr(0, 6), rr(0, 6), rr(0, 6)] }); } }); };
  const cypress = (x, z, h) => { const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26; pts.push(new THREE.Vector2(h * 0.082 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.75) + 0.001, 0.15 + t * h)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), dark); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; g.add(m);
    for (let i = 0; i < 2200; i++) { const t = rr(0.02, 0.97), w = h * 0.082 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.75), a = rr(0, 6.283); cy.push({ p: [x + Math.cos(a) * w, 0.15 + t * h, z + Math.sin(a) * w] }); } };
  olive(-7.6, 4.6, 1.05); olive(13.4, 0.4, 1.15); cypress(12.6, -4.4, 8.4); cypress(10.9, -5.4, 9.6); cypress(9.2, -5.9, 8.6);
  inst(g, new THREE.PlaneGeometry(0.1, 0.03), mat(K.veg, '#ffffff', { double: true, noise: 0.03 }), lv, ['#8c9d7b', '#97a786', '#82936f']); inst(g, new THREE.ConeGeometry(0.035, 0.26, 4), mat(K.veg, '#ffffff', { noise: 0.04 }), cy, ['#35523f', '#2f4a3a', '#3b5a46']);
  // terrasse, pas japonais, piscine
  const st = mat(K.ground, '#ddd3c1', { noise: 0.03 }), da = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) da.push({ p: [5.62 + i * 1.02, 0.04, 3.08 + j * 1.02], s: [1, 0.08, 1] }); for (let i = 0; i < 6; i++) da.push({ p: [0, 0.03, 4.3 + i * 1.02], s: [1.7, 0.06, 0.86] });
  inst(g, new THREE.BoxGeometry(1, 1, 1), st, da);
  box(g, st, 7.4, 0.14, 3.5, 8.1, 0.05, 7.6); const w = box(g, mat(K.cold, '#3f9bb0', { roughness: 0.08, metalness: 0.25, noise: 0.04 }), 6.6, 0.02, 2.7, 8.1, 0.125, 7.6); w.castShadow = false;
  const steel = mat(K.cold, '#3a3733', { noise: 0 }), oak = mat(K.cold, '#b98a5a', { noise: 0.05 }), sl = []; void steel;
  [6.2, 7.5].forEach((x) => { box(g, oak, 0.62, 0.06, 1.7, x, 0.3, 4.75 - 0.25); box(g, oak, 0.62, 0.05, 0.6, x, 0.5, 3.75).rotation.x = 0.7; }); void sl;
  // lavandes en bande nette
  const bu = [], fl = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const x = -5.1 + i * 0.46, z = 4.35 + j * 0.45; if (x > -1.3) continue; bu.push({ p: [x, 0.1, z], s: [1, 0.8, 1] }); for (let k = 0; k < 40; k++) { const a = rr(0, 6.283), d = 0.24 * Math.sqrt(R()); fl.push({ p: [x + Math.cos(a) * d, rr(0.36, 0.46), z + Math.sin(a) * d], r: [Math.sin(a) * d, 0, -Math.cos(a) * d] }); } }
  inst(g, new THREE.IcosahedronGeometry(0.25, 3), mat(K.veg, '#8a9a78', { noise: 0.04 }), bu); inst(g, new THREE.ConeGeometry(0.02, 0.26, 5), mat(K.veg, '#ffffff', { noise: 0 }), fl, ['#8f82bd', '#9b8fc8']);
  return g;
}
export function buildDome() {
  const u = { ...U, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(250, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b;uniform vec4 uLens;varying vec3 v;${NOISE}void main(){float h=normalize(v).y;gl_FragColor=vec4(mix(b,a,smoothstep(-.35,.35,h)),1.);
    #include <colorspace_fragment>
    vec2 q=abs(gl_FragCoord.xy-uLens.xy)-uLens.zw;if(max(q.x,q.y)<0.)gl_FragColor.rgb=iron(.03);}` })); m.userData.u = u; return m;
}
/* horizon : la mer et le Bec de l'Aigle */
export function buildHorizon({ top, mid, low, sea, hill, land }) {
  const g = new THREE.Group();
  const sky = mat(K.sky, '#fff'); const obc = sky.onBeforeCompile;
  sky.lights = false;
  const sm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b,c;uniform vec4 uLens;uniform float uSplit,uThermal,uTime;varying vec3 v;${NOISE}
    void main(){float h=normalize(v).y;vec3 k=mix(c,b,smoothstep(-.02,.16,h));k=mix(k,a,smoothstep(.12,.6,h));
    float cl=smoothstep(.5,.85,fbm(vec3(v.x*3.,h*16.,v.z*3.+uTime*.004)))*smoothstep(.02,.12,h)*(1.-smoothstep(.25,.5,h));k=mix(k,mix(c,vec3(1.),.25),cl*.45);
    gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    vec2 q=abs(gl_FragCoord.xy-uLens.xy)-uLens.zw;float mk=max(uThermal,max(step(max(q.x,q.y),0.),step(uSplit,gl_FragCoord.x)));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,iron(.02+.07*fbm(v*4.)),mk);}` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 24), sm); g.add(dome);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(60, 80), mat(K.ground, land, { noise: 0.24 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; g.add(gr);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(900, 420), mat(K.cold, sea, { roughness: 0.35, noise: 0.03 })); s.rotation.x = -Math.PI / 2; s.position.set(0, -4, -240); g.add(s);
  const ridge = (pts, z, col) => { const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(K.cold, col, { noise: 0.1 })); m.position.z = z; g.add(m); };
  // Bec de l'Aigle : longue montée puis falaise en bec au-dessus de l'eau
  ridge([[-260, -5], [-260, 20], [-210, 26], [-170, 23], [-130, 30], [-104, 36], [-88, 38], [-76, 45], [-68, 44], [-64, 37], [-66, 28], [-60, 18], [-55, 6], [-50, -5]], -190, hill[0]);
  ridge([[60, -5], [90, 5], [130, 12], [180, 24], [230, 30], [290, 34], [290, -5]], -215, hill[1]);
  ridge([[-44, -5], [-41, 2], [-34, 5], [-26, 4], [-20, -5]], -200, hill[1]);
  return g;
}
export function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; return r;
}
export function sun(scene, color, int, pos, { size = 17, map = 2048 } = {}) {
  const l = new THREE.DirectionalLight(color, int); l.position.set(...pos); l.target.position.set(1.5, 2, 0); l.castShadow = true; l.shadow.mapSize.set(map, map);
  Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 90 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.04; l.shadow.radius = 3; scene.add(l, l.target); return l;
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ap = (t) => t.replace(/'/g, '’');
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
