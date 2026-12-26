import assert from 'node:assert/strict';
import { test } from 'node:test';
import { idiomaDe } from '../src/lib/pais.ts';
import { errores } from '../src/lib/validar.ts';

const zonas = {
  es: ['Europe/Madrid', 'Atlantic/Canary', 'America/Mexico_City', 'America/Hermosillo', 'America/Argentina/Buenos_Aires', 'America/Buenos_Aires', 'America/Bogota', 'America/Puerto_Rico', 'America/Havana', 'Pacific/Easter'],
  en: ['America/Sao_Paulo', 'America/Manaus', 'America/New_York', 'America/Phoenix', 'Europe/London', 'Europe/Lisbon', 'America/Port-au-Prince', 'America/Belize', 'Asia/Tokyo', 'UTC', undefined],
};
for (const [idioma, lista] of Object.entries(zonas))
  for (const zona of lista) test(`${zona} → ${idioma}`, () => assert.equal(idiomaDe(zona), idioma));

const texto = (slug) => ({ slug, titulo: 'T', bajada: 'B', esencial: 'E', dato: null, cuerpo: [{ p: 'P' }] });
const nota = (cambios = {}) => ({
  id: '1', seccion: 'modelos', fecha: '2026-12-28', principal: true, aviso_anthropic: false,
  fuentes: [{ nombre: 'F', url: 'https://example.com/' }], paper: null, es: texto('a'), en: texto('b'), ...cambios,
});
const revisar = (notas, archivo = '2026-12-28.json') => errores({ edicion: '2026-12-28', notas }, archivo);

test('una edición correcta pasa', () => assert.deepEqual(revisar([nota()]), []));
const malas = {
  'sin versión en inglés': [[nota({ en: undefined })], /falta la versión «en»/],
  'enlace que ejecuta código': [[nota({ fuentes: [{ nombre: 'F', url: 'javascript:alert(1)' }] })], /dirección incorrecta/],
  'slug que sale de su carpeta': [[nota({ es: texto('../a') })], /slug incorrecto/],
  'dos notas con la misma dirección': [[nota(), nota({ id: '2' })], /slug repetido/],
  'sección desconocida': [[nota({ seccion: 'fisica' })], /sección desconocida/],
  'sin fuentes ni paper': [[nota({ fuentes: [] })], /sin fuentes/],
  'fecha imposible': [[nota({ fecha: '2026-02-30' })], /fecha incorrecta/],
  'edición vacía': [[], /no tiene notas/],
};
for (const [nombre, [notas, motivo]] of Object.entries(malas)) test(nombre, () => assert.match(revisar(notas).join(), motivo));
test('la fecha tiene que coincidir con el archivo', () => assert.match(revisar([nota()], '2026-12-27.json').join(), /no coincide/));
