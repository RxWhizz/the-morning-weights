import type { Idioma, Seccion } from './validar';

const formato = (region: string, opciones: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat(region, { ...opciones, timeZone: 'UTC' });
  return (iso: string) => { const s = f.format(new Date(iso)); return s[0].toUpperCase() + s.slice(1); };
};
const fechas = (region: string) => ({
  corta: formato(region, { day: 'numeric', month: 'short' }),
  larga: formato(region, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  mes: formato(region, { month: 'long', year: 'numeric' }),
});

const es = {
  ...fechas('es-ES'),
  idioma: 'Español',
  prueba: 'Edición de prueba',
  local: 'es_ES',
  descripcion: 'Un periódico breve sobre modelos de IA, IA abierta, mercados y ciencia.',
  secciones: { modelos: 'Modelos', abierto: 'IA abierta', mercados: 'Mercados', ia: 'Investigación en IA', ciencia: 'Ciencia' } as Record<Seccion, string>,
  sobreSeccion: (s: string) => `${s} en The Morning Weights: las notas más recientes, con sus fuentes originales.`,
  saltar: 'Saltar al contenido',
  portada: 'Portada',
  esencial: 'Lo esencial',
  ultimaHora: 'Última hora',
  hoy: 'Hoy',
  ayer: 'Ayer',
  descubrimientos: 'Descubrimientos',
  numero: (n: number) => `Edición N.º ${new Intl.NumberFormat('es-ES').format(n)}`,
  notas: (n: number) => (n === 1 ? '1 nota' : `${n} notas`),
  edicionDel: (fecha: string) => `Edición del ${fecha[0].toLowerCase()}${fecha.slice(1)}`,
  lectura: (n: number) => `${n} min de lectura`,
  firma: 'Redactado con IA',
  seguir: 'Leer análisis completo',
  anterior: 'Edición anterior',
  siguiente: 'Edición siguiente',
  verArchivo: 'Ver todas las ediciones',
  vacio: 'Todavía no hay ninguna edición publicada.',
  archivo: 'Archivo',
  sobreArchivo: 'Todas las ediciones de The Morning Weights, de la más nueva a la más antigua.',
  navSecciones: 'Secciones',
  navSitio: 'Sobre el periódico',
  acerca: 'Acerca de',
  privacidad: 'Privacidad',
  pie: 'Textos redactados con IA a partir de las fuentes enlazadas; pueden contener errores. No son consejos de inversión.',
  colofon: 'Compuesto en Manufacturing Consent, Newsreader, Source Serif, Inter y JetBrains Mono.',
  conflicto: 'The Morning Weights usa modelos de Anthropic para redactar parte de sus textos.',
  fuente: 'Fuente',
  fuentes: 'Fuentes',
  autores: (a: string[]) => `, de ${lista('es', a)}.`,
  leerPaper: 'Leer el paper en arXiv',
  correccion: (dia: string) => `Corregido el ${dia.toLowerCase()}.`,
  antes: 'Antes en The Morning Weights',
  notaPaper: 'Este texto lo redactó una IA a partir del resumen publicado en arXiv, no del paper completo.',
  notaFuentes: 'Este texto lo redactó una IA a partir de las fuentes enlazadas.',
  noInversion: 'No es una recomendación de inversión.',
  mercados: 'Mercados',
  variacion: 'Variación del día',
  datosDe: 'Datos de TradingView',
};

const en: typeof es = {
  ...fechas('en-US'),
  idioma: 'English',
  prueba: 'Test edition',
  local: 'en_US',
  descripcion: 'A short daily paper on AI models, open models, markets and science.',
  secciones: { modelos: 'Models', abierto: 'Open models', mercados: 'Markets', ia: 'AI research', ciencia: 'Science' },
  sobreSeccion: (s) => `${s} in The Morning Weights: the latest stories, with their original sources.`,
  saltar: 'Skip to content',
  portada: 'Front page',
  esencial: 'The essentials',
  ultimaHora: 'Breaking news',
  hoy: 'Today',
  ayer: 'Yesterday',
  descubrimientos: 'Discoveries',
  numero: (n) => `Issue No. ${new Intl.NumberFormat('en-US').format(n)}`,
  notas: (n) => (n === 1 ? '1 story' : `${n} stories`),
  edicionDel: (fecha) => `Issue of ${fecha}`,
  lectura: (n) => `${n} min read`,
  firma: 'Written by AI',
  seguir: 'Read the full story',
  anterior: 'Previous issue',
  siguiente: 'Next issue',
  verArchivo: 'See every issue',
  vacio: 'No issue has been published yet.',
  archivo: 'Archive',
  sobreArchivo: 'Every issue of The Morning Weights, newest first.',
  navSecciones: 'Sections',
  navSitio: 'About the paper',
  acerca: 'About',
  privacidad: 'Privacy',
  pie: 'Written by AI from the linked sources; it can contain errors. Not investment advice.',
  colofon: 'Set in Manufacturing Consent, Newsreader, Source Serif, Inter and JetBrains Mono.',
  conflicto: 'The Morning Weights uses Anthropic models to write some of its stories.',
  fuente: 'Source',
  fuentes: 'Sources',
  autores: (a) => `, by ${lista('en', a)}.`,
  leerPaper: 'Read the paper on arXiv',
  correccion: (dia: string) => `Corrected on ${dia}.`,
  antes: 'Earlier in The Morning Weights',
  notaPaper: 'This text was written by AI from the abstract published on arXiv, not from the full paper.',
  notaFuentes: 'This text was written by AI from the linked sources.',
  noInversion: 'It is not investment advice.',
  mercados: 'Markets',
  variacion: 'Change today',
  datosDe: 'Data from TradingView',
};

/** Hasta seis nombres; algunos papers tienen cientos. */
function lista(lang: Idioma, nombres: string[]): string {
  const resto = nombres.length - 6;
  const vistos = resto > 1 ? [...nombres.slice(0, 6), lang === 'es' ? `${resto} más` : `${resto} more`] : nombres;
  return new Intl.ListFormat(lang).format(vistos);
}

/** «GLM-5.4» no se parte al final de una línea: el carácter invisible une el guion con la cifra. */
export const sinPartir = (s: string) => s.replace(/-(?=\d)/g, '-\u2060');

export const textos: Record<Idioma, typeof es> = { es, en };
