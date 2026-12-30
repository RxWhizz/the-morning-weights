/** Una edición tal como la escribe el motor. Todos los textos son texto plano. */
export const idiomas = ['es', 'en'] as const;
export type Idioma = (typeof idiomas)[number];
export const claves = ['modelos', 'abierto', 'mercados', 'ia', 'ciencia'] as const;
export type Seccion = (typeof claves)[number];

export interface Texto {
  slug: string;
  titulo: string;
  bajada: string;
  /** Una frase para «Lo esencial», que abre la portada. */
  esencial: string;
  dato?: { valor: string; texto: string } | null;
  cuerpo: ({ p: string; h?: undefined } | { h: string; p?: undefined })[];
}
/** Una nota de una edición anterior. */
export interface Relacionada { edicion: string; id: string }
/** Un error ya corregido: qué estaba mal, en cada idioma. */
export interface Correccion { fecha: string; es: string; en: string }
export interface NotaCruda {
  id: string;
  seccion: Seccion;
  /** Día de la noticia; los descubrimientos no la llevan. */
  fecha: string | null;
  principal: boolean;
  /** La nota habla de la empresa cuyos modelos redactan el periódico. */
  aviso_anthropic: boolean;
  fuentes: { nombre: string; url: string }[];
  /** Solo en los descubrimientos: el paper del que salen. Una noticia de «ia» o «ciencia» lleva `null` y sus fuentes. */
  paper: { titulo: string; autores: string[]; url: string } | null;
  /** Hasta tres. Si la web no tiene esa edición, no se enseña. */
  relacionadas?: Relacionada[] | null;
  correcciones?: Correccion[] | null;
  es: Texto;
  en: Texto;
}
export interface EdicionCruda { edicion: string; prueba?: boolean; notas: NotaCruda[] }

/** Un aviso del panel de última hora. */
export interface Aviso {
  id: string;
  /** Sin hora si la fuente solo da el día. */
  hora: string | null;
  caduca: string;
  fuente: { nombre: string; url: string };
  es: string;
  en: string;
}

export const esDia = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const texto = (s: unknown) => typeof s === 'string' && s.trim() !== '';
const enlaceWeb = (s: unknown) => typeof s === 'string' && URL.canParse(s) && /^https?:$/.test(new URL(s).protocol);

function erroresRelacionadas(lista: unknown, edicion: string): string[] {
  if (lista == null) return [];
  if (!Array.isArray(lista)) return ['«relacionadas» no es una lista'];
  const mal = lista.length > 3 ? [`tiene ${lista.length} relacionadas y caben 3`] : [];
  const vistas = new Set<string>();
  for (const r of lista) {
    const clave = `${r?.edicion}/${r?.id}`;
    if (!esDia(r?.edicion) || !texto(r?.id)) mal.push(`relacionada incorrecta: ${JSON.stringify(r)}`);
    else if (r.edicion >= edicion) mal.push(`relacionada que no es de una edición anterior: ${clave}`);
    else if (vistas.has(clave)) mal.push(`relacionada repetida: ${clave}`);
    vistas.add(clave);
  }
  return mal;
}

/** Todo lo que impide publicar la edición. Vacío si está bien. */
export function errores(e: EdicionCruda, archivo: string): string[] {
  const mal: string[] = [];
  if (!esDia(e?.edicion) || archivo !== `${e.edicion}.json`) mal.push(`«edicion» es ${e?.edicion} y no coincide con el archivo`);
  if (!Array.isArray(e?.notas) || !e.notas.length) return [...mal, 'no tiene notas'];
  const vistos = new Set<string>();
  const ids = new Set<string>();
  for (const n of e.notas) {
    const falla = (motivo: string) => mal.push(`${n.id ?? '(sin id)'}: ${motivo}`);
    if (!texto(n.id)) falla('falta «id»');
    if (ids.has(n.id)) falla('«id» repetido en la edición');
    ids.add(n.id);
    if (!claves.includes(n.seccion)) falla(`sección desconocida: ${n.seccion}`);
    if (n.fecha != null && !esDia(n.fecha)) falla(`fecha incorrecta: ${n.fecha}`);
    if (!n.paper && !n.fuentes?.length) falla('sin fuentes ni paper');
    if (n.paper && !(texto(n.paper.titulo) && n.paper.autores?.length)) falla('el paper no tiene título o autores');
    for (const url of [...(n.fuentes ?? []).map((f) => f.url), ...(n.paper ? [n.paper.url] : [])])
      if (!enlaceWeb(url)) falla(`dirección incorrecta: ${url}`);
    const fe = n.correcciones ?? [];
    if (!Array.isArray(fe) || !fe.every((c) => esDia(c?.fecha) && texto(c.es) && texto(c.en))) falla('corrección incompleta');
    for (const motivo of erroresRelacionadas(n.relacionadas, e.edicion)) falla(motivo);
    for (const lang of idiomas) {
      const t = n[lang];
      if (!t) { falla(`falta la versión «${lang}»`); continue; }
      for (const campo of ['titulo', 'bajada', 'esencial'] as const) if (!texto(t[campo])) falla(`${lang}: falta «${campo}»`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug ?? '')) falla(`${lang}: slug incorrecto: ${t.slug}`);
      if (vistos.has(`${lang}/${t.slug}`)) falla(`${lang}: slug repetido en la edición: ${t.slug}`);
      vistos.add(`${lang}/${t.slug}`);
      if (t.dato && !(texto(t.dato.valor) && texto(t.dato.texto))) falla(`${lang}: «dato» incompleto`);
      if (!t.cuerpo?.some((b) => texto(b.p)) || !t.cuerpo.every((b) => texto(b.p) || texto(b.h))) falla(`${lang}: cuerpo vacío o incompleto`);
    }
  }
  return mal;
}

const momento = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) && !Number.isNaN(Date.parse(s));
/** Lo que impide publicar el panel de última hora. */
export function erroresPanel(p: { avisos: Aviso[] }): string[] {
  if (!Array.isArray(p?.avisos)) return ['no tiene «avisos»'];
  if (p.avisos.length > 3) return [`tiene ${p.avisos.length} avisos y caben 3`];
  return p.avisos.flatMap((a) => [
    ...(texto(a.es) && texto(a.en) ? [] : [`${a.id}: falta un idioma`]),
    ...(momento(a.caduca) && (a.hora === null || momento(a.hora)) ? [] : [`${a.id}: hora incorrecta`]),
    ...(texto(a.fuente?.nombre) && enlaceWeb(a.fuente?.url) ? [] : [`${a.id}: fuente incorrecta`]),
  ]);
}
