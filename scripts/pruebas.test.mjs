import assert from 'node:assert/strict';
import { test } from 'node:test';
import { idiomaDe } from '../src/lib/pais.ts';
import { errores, erroresPanel } from '../src/lib/validar.ts';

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
test('ciencia admite noticias con fuentes y papers', () => {
  const paper = { titulo: 'T', autores: ['A'], url: 'https://arxiv.org/' };
  assert.deepEqual(revisar([nota({ seccion: 'ciencia' }), nota({ id: '2', seccion: 'ciencia', fuentes: [], paper, es: texto('c'), en: texto('d') })]), []);
  assert.match(revisar([nota({ seccion: 'ciencia', fuentes: [] })]).join(), /sin fuentes ni paper/);
});

test('una nota puede llevar correcciones', () =>
  assert.deepEqual(revisar([nota({ correcciones: [{ fecha: '2026-12-29', es: 'E', en: 'E' }] })]), []));
const antes = (n) => ({ edicion: `2026-12-${n}`, id: 'x' });
test('una nota admite de cero a tres relacionadas', () => {
  for (const relacionadas of [undefined, null, [], [antes(27)], [antes(25), antes(26), { edicion: '2026-12-26', id: 'y' }]])
    assert.deepEqual(revisar([nota({ relacionadas })]), []);
});
const malas = {
  'sin versión en inglés': [[nota({ en: undefined })], /falta la versión «en»/],
  'enlace que ejecuta código': [[nota({ fuentes: [{ nombre: 'F', url: 'javascript:alert(1)' }] })], /dirección incorrecta/],
  'slug que sale de su carpeta': [[nota({ es: texto('../a') })], /slug incorrecto/],
  'dos notas con la misma dirección': [[nota(), nota({ id: '2' })], /slug repetido/],
  'sección desconocida': [[nota({ seccion: 'fisica' })], /sección desconocida/],
  'sin fuentes ni paper': [[nota({ fuentes: [] })], /sin fuentes/],
  'fecha imposible': [[nota({ fecha: '2026-02-30' })], /fecha incorrecta/],
  'edición vacía': [[], /no tiene notas/],
  'id repetido': [[nota(), nota({ es: texto('c'), en: texto('d') })], /«id» repetido/],
  'cuatro relacionadas': [[nota({ relacionadas: [antes(24), antes(25), antes(26), antes(27)] })], /caben 3/],
  'relacionadas que no son una lista': [[nota({ relacionadas: 'x' })], /no es una lista/],
  'relacionada sin id': [[nota({ relacionadas: [{ edicion: '2026-12-27' }] })], /relacionada incorrecta/],
  'relacionada vacía': [[nota({ relacionadas: [null] })], /relacionada incorrecta/],
  'relacionada con fecha imposible': [[nota({ relacionadas: [antes(32)] })], /relacionada incorrecta/],
  'relacionada del mismo día': [[nota({ relacionadas: [antes(28)] })], /no es de una edición anterior/],
  'corrección sin inglés': [[nota({ correcciones: [{ fecha: '2026-12-29', es: 'E' }] })], /corrección incompleta/],
  'corrección sin fecha': [[nota({ correcciones: [{ es: 'E', en: 'E' }] })], /corrección incompleta/],
  'relacionada repetida': [[nota({ relacionadas: [antes(27), antes(27)] })], /relacionada repetida/],
};
for (const [nombre, [notas, motivo]] of Object.entries(malas)) test(nombre, () => assert.match(revisar(notas).join(), motivo));
test('la fecha tiene que coincidir con el archivo', () => assert.match(revisar([nota()], '2026-12-27.json').join(), /no coincide/));

const aviso = (cambios = {}) => ({ id: '1', hora: '2026-12-28T14:05:00Z', caduca: '2026-12-29T02:05:00Z', fuente: { nombre: 'F', url: 'https://example.com/' }, es: 'E', en: 'E', ...cambios });
test('el panel admite de cero a tres avisos, con o sin hora', () => {
  for (const avisos of [[], [aviso()], [aviso(), aviso({ hora: null }), aviso()]]) assert.deepEqual(erroresPanel({ avisos }), []);
});
const malos = {
  'sin inglés': [[aviso({ en: '' })], /falta un idioma/],
  'enlace que ejecuta código': [[aviso({ fuente: { nombre: 'F', url: 'javascript:alert(1)' } })], /fuente incorrecta/],
  'sin caducidad': [[aviso({ caduca: null })], /hora incorrecta/],
  'cuatro avisos': [[aviso(), aviso(), aviso(), aviso()], /caben 3/],
};
for (const [caso, [avisos, motivo]] of Object.entries(malos)) test(`panel: ${caso}`, () => assert.match(erroresPanel({ avisos }).join(), motivo));
