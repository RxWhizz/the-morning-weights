// Después de `astro build`: lo que se publicará cumple las reglas de enlaces, idiomas, buscadores y diseño.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const out = resolve(process.env.NEURON_SALIDA ?? 'dist');
const datos = resolve(process.env.NEURON_DATOS ?? 'data');
const base = '/the-morning-weights/';
const web = `https://rxwhizz.github.io${base}`;
const files = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const path = join(dir, f);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
const all = files(out);
const pages = all.filter((f) => f.endsWith('.html'));
const { vivo } = JSON.parse(readFileSync(join(datos, 'sitio.json'), 'utf8'));
const problems = [];
if (typeof vivo !== 'boolean') problems.push('sitio.json: «vivo» debe ser true o false');

/** El archivo de una ruta de la web, o nada si no existe. */
const archivo = (ruta) => {
  if (!ruta.startsWith(base)) return;
  const f = join(out, decodeURI(ruta.slice(base.length)), ruta.endsWith('/') ? 'index.html' : '');
  return existsSync(f) && statSync(f).isFile() ? f : undefined;
};
const alternas = (html) => Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const nombre = relative(out, page);
  const falla = (motivo) => problems.push(`${nombre}: ${motivo}`);
  for (const [, link] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    // dentro de la web: rutas con la base o direcciones completas; cualquier otra ruta es un descuido
    const ruta = link.startsWith(web) ? link.slice(web.length - base.length) : link;
    if (/^(https?:|#)/.test(ruta)) continue;
    if (!archivo(ruta.split(/[?#]/)[0])) falla(`enlace roto o sin la base: ${link}`);
  }
  // los datos estructurados para buscadores no son código: el navegador no los ejecuta
  if (/<script(?![^>]*\bsrc=)(?! type="application\/ld\+json")[^>]*>/.test(html)) falla('script incrustado');
  if (/http-equiv="refresh"/i.test(html)) falla('redirige');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) falla('debe tener un solo h1');
  if (html.includes('content="noindex"') !== (!vivo || nombre === '404.html')) falla(vivo ? '«noindex» mal puesto' : 'falta noindex');

  const lang = nombre.match(/^(es|en)\//)?.[1];
  if (!lang) continue;
  if (!html.includes(`<html lang="${lang}"`)) falla(`no declara el idioma ${lang}`);
  const propia = web + nombre.replace(/index\.html$/, '');
  if (!html.includes(`<link rel="canonical" href="${propia}"`)) falla('dirección canónica incorrecta');
  const versiones = alternas(html);
  const otro = lang === 'es' ? 'en' : 'es';
  const pareja = versiones[otro] && archivo(versiones[otro].slice(web.length - base.length));
  if (versiones[lang] !== propia || !versiones['x-default']) falla('hreflang incorrecto');
  if (!pareja || alternas(readFileSync(pareja, 'utf8'))[lang] !== propia) falla(`la versión «${otro}» no existe o no enlaza a esta`);
  if (!html.includes(`href="${versiones[otro]?.slice(web.length - base.length)}" lang="${otro}"`)) falla('falta el enlace visible para cambiar de idioma');
}

// cada nota de cada edición, en los dos idiomas
let notas = 0;
const ediciones = existsSync(join(datos, 'ediciones')) ? readdirSync(join(datos, 'ediciones')).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)) : [];
for (const f of ediciones) {
  const e = JSON.parse(readFileSync(join(datos, 'ediciones', f), 'utf8'));
  for (const n of e.notas) {
    notas++;
    for (const lang of ['es', 'en'])
      if (!archivo(`${base}${lang}/${e.edicion}/${n[lang].slug}/`)) problems.push(`${f}: la nota ${n.id} no tiene página en «${lang}»`);
  }
}

const mapa = [...readFileSync(join(out, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!vivo && mapa.length) problems.push('el mapa del sitio enseña páginas ocultas');
if (vivo && mapa.length !== pages.length - 1) problems.push(`el mapa del sitio tiene ${mapa.length} páginas y la web, ${pages.length - 1}`);
for (const p of mapa) if (!archivo(p.slice(web.length - base.length))) problems.push(`mapa del sitio: no existe ${p}`);

const css = all.filter((f) => /\.(css|html)$/.test(f)).map((f) => [f, readFileSync(f, 'utf8')]);
const forbidden = [
  [/box-shadow|drop-shadow/, 'sombra'],
  [/border(?:-[a-z]+)*-radius:\s*(?!0\s*[;}])/, 'borde redondeado'],
  [/display:\s*(?:inline-)?grid|grid-template|column-count|columns:/, 'cuadrícula o varias columnas'],
  [/url\(["']?\/(?!the-morning-weights\/)/, 'dirección sin la base'],
];
for (const [file, text] of css) for (const [rule, name] of forbidden) if (rule.test(text)) problems.push(`${relative(out, file)}: ${name}`);

if (problems.length) {
  console.error(problems.slice(0, 20).join('\n'));
  process.exit(1);
}
console.log(`${pages.length} páginas y ${notas} notas en dos idiomas (${vivo ? 'visible para' : 'oculta a'} buscadores): enlaces, idiomas y reglas de diseño correctos`);
