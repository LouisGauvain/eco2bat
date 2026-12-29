import missions from './src/missions.mjs'; import { buildSync } from 'esbuild'; import fs from 'fs';
const out = '/Users/louisgauvain/Desktop/eco2bat/maquettes'; fs.mkdirSync(out + '/img', { recursive: true });
const rd = (f) => fs.readFileSync('src/' + f, 'utf8');
const fonts = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400..700;1,400&family=Source+Serif+4:opsz,wght@8..60,400..700&display=swap">';
const top = '<header class="top"><a href="index.html" aria-label="Retour aux trois pistes"><img src="../public/logo.svg" alt="ECO2BAT"></a><nav><a href="#">Rénovation</a><a href="#">DPE</a><a href="#">Audit</a><a href="#">Mesures</a><a href="#">Eau et énergie</a><a class="btn" href="#contact">Contact</a></nav></header>';
const names = { dpe: 'dpe', ...Object.fromEntries(Object.keys(missions).map((k) => [k, k])), a: 'piste-a-camera-thermique', b: 'piste-b-visite-guidee', c: 'piste-c-atelier', d: 'piste-d-camera-et-visite', e: 'piste-e-photo' };
const mission = (k) => k === 'dpe' || k in missions;
const source = (k) => { if (!(k in missions)) return rd(k + '.html'); const d = rd('dpe.html'); return d.slice(0, d.indexOf('<!--TOP-->') + 10).replace(/<title>.*?<\/title>/, `<title>${missions[k].titre} | ECO2BAT</title>`) + '\n' + missions[k].html + '\n<script>/*JS*/</script></body></html>'; };
for (const k of process.argv.slice(2).flatMap((k) => (k === 'missions' ? ['dpe', ...Object.keys(missions)] : [k]))) {
  const js = buildSync({ entryPoints: [`src/${mission(k) ? 'mission' : k}.js`], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022' }).outputFiles[0].text.replaceAll('</script', '<\\/script');
  const typo = (t) => t.replace(/(<style>[\s\S]*?<\/style>)|(<[^>]+>)|(\p{L})'/gu, (m, a, b, c) => (a || b ? m : c + '’')).replace(/(<script>[\s\S]*|<style>[\s\S]*?<\/style>|<[^>]+>)|(?<=[\p{L}\d]) ([:?!;])/gu, (m, a, b) => a || '\u00a0' + b);
  const h = typo(source(k).replace('<!--TAIL-->', () => rd(k === 'e' ? 'tail-e.html' : 'tail.html'))).replace('<!--FONTS-->', () => fonts).replace('/*BASE*/', () => rd('base.css')).replace('/*MISSIONCSS*/', () => rd('mission.css')).replace('/*TAILCSS*/', () => rd('tail-e.css')).replace('<!--TOP-->', () => (k === 'e' ? rd('top-e.html') : mission(k) ? rd('top-e.html').replace('class="logo" href="#"', 'class="logo" href="piste-e-photo.html"').replaceAll(`<a href="${k}.html"`, `<a aria-current="page" href="${k}.html"`) : top)).replace('<!--FOOT-->', () => rd('foot.html').replace(/(<[^>]+>)|(\p{L})'/gu, (m, a, b) => a || b + '’')).replace('/*JS*/', () => js);
  fs.writeFileSync(`${out}/${names[k]}.html`, k >= 'd' && !mission(k) ? h.replace('href="#contact">Contact<', 'href="#contact">Demander une visite<') : h); console.log(k, (h.length / 1024 | 0) + ' Ko');
}

fs.writeFileSync(out + '/index.html', rd('index.html').replace('<!--FONTS-->', () => fonts).replace('/*BASE*/', () => rd('base.css')));
const cj = buildSync({ entryPoints: ['src/clients.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022' }).outputFiles[0].text;
fs.writeFileSync(out + '/clients.html', rd('clients.html').replace(/(<style>[\s\S]*?<\/style>|<script>[\s\S]*|<[^>]+>)|(\p{L})'/gu, (m, a, b) => a || b + '’').replace('<!--FONTS-->', () => fonts).replace('/*JS*/', () => cj).replace('/*BASE*/', () => rd('base.css')));
