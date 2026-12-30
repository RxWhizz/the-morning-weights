import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { claves, errores, erroresPanel, idiomas, type Aviso, type EdicionCruda, type Idioma, type NotaCruda, type Seccion } from './validar';

export { claves, idiomas, type Idioma, type Seccion };
export interface Nota extends NotaCruda { edicion: string }
/** `numero`: el puesto de la edición en el archivo; la primera es la 1. */
export interface Edicion { edicion: string; numero: number; notas: Nota[] }
/** La misma página en los dos idiomas. */
export type Par = Record<Idioma, string>;

export const NOMBRE = 'The Morning Weights';
export const INCIDENCIAS = 'https://github.com/RxWhizz/the-morning-weights/issues';

// El motor cambia esta carpeta para ver un ensayo antes de publicarlo.
const raiz = resolve(process.env.NEURON_DATOS ?? 'data');
const leer = <T>(...ruta: string[]): T => JSON.parse(readFileSync(join(raiz, ...ruta), 'utf8'));

/** Con `false`, los buscadores no deben guardar ninguna página. */
export const vivo = leer<{ vivo: boolean }>('sitio.json').vivo === true;

const carpeta = join(raiz, 'ediciones');
const archivos = existsSync(carpeta) ? readdirSync(carpeta).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort() : [];
/** De la más nueva a la más antigua. */
export const ediciones: Edicion[] = archivos
  .map((archivo, i) => {
    const e = leer<EdicionCruda>('ediciones', archivo);
    const mal = errores(e, archivo);
    if (vivo && e.prueba) throw new Error(`${archivo} es de prueba y no puede numerarse ni indexarse`);
    if (mal.length) throw new Error(`${archivo}: ${mal.join('; ')}`);
    return { edicion: e.edicion, numero: i + 1, notas: e.notas.map((n) => ({ ...n, edicion: e.edicion })) };
  })
  .reverse();

const panel = existsSync(join(raiz, 'ultima-hora.json')) ? leer<{ avisos: Aviso[] }>('ultima-hora.json') : { avisos: [] };
const malPanel = erroresPanel(panel);
if (malPanel.length) throw new Error(`ultima-hora.json: ${malPanel.join('; ')}`);
/** Horas en UTC, para que el texto sin JavaScript sea correcto. */
export const avisos: Aviso[] = panel.avisos.map((a) => ({ ...a, hora: a.hora && new Date(a.hora).toISOString() }));

export const deSeccion = (seccion: Seccion) => ediciones.flatMap((e) => e.notas.filter((n) => n.seccion === seccion));
/** Las notas anteriores que enlaza esta. Se saltan las de ediciones que la web no tiene; finish.mjs avisa si falta la nota. */
export const relacionadas = (n: Nota): Nota[] =>
  (n.relacionadas ?? []).flatMap((r) => ediciones.find((e) => e.edicion === r.edicion)?.notas.find((x) => x.id === r.id) ?? []);
/** La nota que abre la edición, las demás noticias y los descubrimientos. */
export function partes(e: Edicion) {
  const noticias = e.notas.filter((n) => !n.paper);
  const descubrimientos = e.notas.filter((n) => n.paper);
  const principal = noticias.find((n) => n.principal) ?? noticias[0];
  return { principal, resto: noticias.filter((n) => n !== principal), descubrimientos };
}

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const url = (ruta = '') => base + ruta;
const par = (ruta: (lang: Idioma) => string): Par => ({ es: url(`es/${ruta('es')}`), en: url(`en/${ruta('en')}`) });

/** El último tramo de cada dirección. No se cambian: hay enlaces a ellas. */
export const tramos = {
  modelos: { es: 'modelos', en: 'models' },
  abierto: { es: 'ia-abierta', en: 'open-models' },
  mercados: { es: 'mercados', en: 'markets' },
  ia: { es: 'investigacion-ia', en: 'ai-research' },
  ciencia: { es: 'ciencia', en: 'science' },
  archivo: { es: 'archivo', en: 'archive' },
  acerca: { es: 'acerca', en: 'about' },
  privacidad: { es: 'privacidad', en: 'privacy' },
} satisfies Record<Seccion | 'archivo' | 'acerca' | 'privacidad', Par>;
export const portada = par(() => '');
export const pagina = (clave: keyof typeof tramos) => par((lang) => `${tramos[clave][lang]}/`);
export const deEdicion = (e: { edicion: string }) => par(() => `${e.edicion}/`);
/** La fecha evita que dos notas de días distintos choquen. */
export const deNota = (n: Nota) => par((lang) => `${n.edicion}/${n[lang].slug}/`);

export const minutos = (n: Nota, lang: Idioma) =>
  Math.ceil(n[lang].cuerpo.map((b) => b.p ?? b.h).join(' ').split(/\s+/).length / 200);

/** Descripción para buscadores: palabras enteras, hasta el largo que enseña Google. */
export function breve(texto: string, max = 160): string {
  if (texto.length <= max) return texto;
  return `${texto.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '')}…`;
}
