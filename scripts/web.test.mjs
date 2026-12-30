// Genera la web entera con ediciones ficticias, en carpetas que git ignora, y mira lo que sale.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';

const datos = resolve('prueba-web');
const salida = resolve('dist-prueba-web');
const correr = (...orden) => spawnSync(process.execPath, orden, { encoding: 'utf8', env: { ...process.env, NEURON_DATOS: datos, NEURON_SALIDA: salida, ASTRO_TELEMETRY_DISABLED: '1' } });
const leer = (ruta) => readFileSync(join(salida, ruta), 'utf8');
const borrar = () => { for (const c of [datos, salida]) rmSync(c, { recursive: true, force: true }); };

const texto = (lang, id) => ({ slug: `${id}-${lang}`, titulo: `Titular ${id} ${lang}`, bajada: 'B', esencial: `Esencial ${id} ${lang}`, dato: null, cuerpo: [{ p: 'P' }] });
const nota = (id, seccion, cambios = {}) => ({
  id, seccion, fecha: '2026-12-28', principal: false, aviso_anthropic: false,
  fuentes: [{ nombre: 'Agencia ficticia', url: 'https://example.com/' }], paper: null, es: texto('es', id), en: texto('en', id), ...cambios,
});
const paper = { fecha: null, fuentes: [], paper: { titulo: 'Paper', autores: ['A'], url: 'https://arxiv.org/' } };
const escribir = (edicion, notas) => writeFileSync(join(datos, 'ediciones', `${edicion}.json`), JSON.stringify({ edicion, notas }));
const hoy = (relacionadas) => [
  nota('chips', 'mercados', { principal: true, relacionadas }),
  nota('telescopio', 'ciencia'),
  nota('perovskita', 'ciencia', paper),
];
const buenas = [{ edicion: '2026-12-27', id: 'ley' }, { edicion: '2026-11-01', id: 'perdida' }, { edicion: '2026-12-26', id: 'sonda' }];

let web;
before(() => {
  borrar();
  mkdirSync(join(datos, 'ediciones'), { recursive: true });
  writeFileSync(join(datos, 'sitio.json'), '{"vivo": false}');
  escribir('2026-12-26', [nota('sonda', 'ciencia', { principal: true })]);
  escribir('2026-12-27', [nota('ley', 'mercados')]);
  escribir('2026-12-28', hoy(buenas));
  web = correr('node_modules/astro/bin/astro.mjs', 'build');
});
after(borrar);

test('la web se genera y cumple las reglas', () => {
  assert.equal(web.status, 0, web.stderr);
  const fin = correr('scripts/finish.mjs');
  assert.equal(fin.status, 0, fin.stderr);
});

test('los ensayos llevan aviso, sin índice ni numeración oficial', () => {
  for (const [lang, aviso] of [['es', 'Edición de prueba'], ['en', 'Test edition']]) {
    for (const ruta of ['', '2026-12-28/', `2026-12-28/telescopio-${lang}/`]) {
      const html = leer(`${lang}/${ruta}index.html`);
      assert.ok(html.includes('data-prueba') && html.includes(aviso));
      assert.match(html, /name="robots" content="noindex"/);
      assert.doesNotMatch(html, /Edición N.º |Issue No\. /);
    }
    assert.ok(leer(`${lang}/rss.xml`).includes(aviso));
  }
  assert.doesNotMatch(leer('sitemap.xml'), /<loc>/);
});

const idiomas = {
  es: { antes: 'Antes en The Morning Weights', dia: 'Domingo, 27 de diciembre de 2026', seccion: 'ciencia', descubrimientos: 'Descubrimientos', fuentes: 'a partir de las fuentes enlazadas' },
  en: { antes: 'Earlier in The Morning Weights', dia: 'Sunday, December 27, 2026', seccion: 'science', descubrimientos: 'Discoveries', fuentes: 'from the linked sources' },
};
for (const [lang, t] of Object.entries(idiomas)) {
  test(`relacionadas en «${lang}»: en orden, con su fecha y sin la edición que falta`, () => {
    const bloque = leer(`${lang}/2026-12-28/chips-${lang}/index.html`).match(/<nav aria-labelledby="antes"[\s\S]*?<\/nav>/)[0];
    assert.deepEqual([...bloque.matchAll(/href="([^"]+)"/g)].map((m) => m[1]), [`/the-morning-weights/${lang}/2026-12-27/ley-${lang}/`, `/the-morning-weights/${lang}/2026-12-26/sonda-${lang}/`]);
    for (const s of [t.antes, t.dia, `Titular ley ${lang}`]) assert.ok(bloque.includes(s), s);
  });
  test(`sin relacionadas no hay bloque en «${lang}»`, () => assert.ok(!leer(`${lang}/2026-12-28/telescopio-${lang}/index.html`).includes(t.antes)));

  test(`una noticia de ciencia va con las noticias y el paper, con los descubrimientos («${lang}»)`, () => {
    for (const ruta of [`${lang}/index.html`, `${lang}/2026-12-28/index.html`]) {
      const [noticias, descubrimientos] = leer(ruta).match(/<main[\s\S]*<\/main>/)[0].split(new RegExp(`<h2[^>]*>${t.descubrimientos}</h2>`));
      assert.ok(noticias.includes(`Esencial telescopio ${lang}`) && noticias.includes(`Titular telescopio ${lang}`));
      assert.ok(!noticias.includes(`perovskita ${lang}`));
      assert.ok(descubrimientos.includes(`Titular perovskita ${lang}`) && !descubrimientos.includes(`telescopio ${lang}`));
    }
  });
  test(`una noticia de ciencia puede abrir la edición («${lang}»)`, () => assert.ok(leer(`${lang}/2026-12-26/index.html`).includes(`Esencial sonda ${lang}`)));
  test(`la sección de ciencia lleva las dos («${lang}»)`, () => {
    const html = leer(`${lang}/${t.seccion}/index.html`);
    for (const id of ['telescopio', 'perovskita', 'sonda']) assert.ok(html.includes(`Titular ${id} ${lang}`), id);
  });
  test(`una noticia de ciencia enlaza sus fuentes, no arXiv («${lang}»)`, () => {
    const html = leer(`${lang}/2026-12-28/telescopio-${lang}/index.html`);
    assert.ok(html.includes('Agencia ficticia') && html.includes(t.fuentes) && !html.includes('arXiv'));
  });
}

test('finish.mjs detiene una relacionada que no existe en una edición que sí está', () => {
  escribir('2026-12-28', hoy([{ edicion: '2026-12-27', id: 'otra' }]));
  const fin = correr('scripts/finish.mjs');
  assert.equal(fin.status, 1);
  assert.match(fin.stderr, /enlaza a 2026-12-27\/otra, que no existe/);
});
test('finish.mjs detiene una nota que no enseña su relacionada', () => {
  escribir('2026-12-28', [...hoy(buenas).slice(0, 1), nota('telescopio', 'ciencia', { relacionadas: buenas }), hoy()[2]]);
  assert.match(correr('scripts/finish.mjs').stderr, /telescopio no enlaza bien sus relacionadas/);
});
