import type { APIContext } from 'astro';
import { claves, deEdicion, deNota, deSeccion, ediciones, pagina, portada, url, vivo, type Par } from '../lib/data';

/** Todas las páginas que pueden guardar los buscadores: ninguna hasta que la web esté viva. */
export function GET(context: APIContext) {
  const nueva = ediciones[0]?.edicion;
  const paginas: [Par, string?][] = [
    [portada, nueva],
    [pagina('archivo'), nueva],
    ...claves.map((s): [Par, string?] => [pagina(s), deSeccion(s)[0]?.edicion]),
    [pagina('acerca')],
    [pagina('privacidad')],
    ...ediciones.flatMap((e): [Par, string][] => [[deEdicion(e), e.edicion], ...e.notas.map((n): [Par, string] => [deNota(n), e.edicion])]),
  ];
  const lista: [string, string?][] = [[url()], ...paginas.flatMap(([par, dia]): [string, string?][] => [[par.es, dia], [par.en, dia]])];
  const entradas = (vivo ? lista : []).map(([ruta, dia]) =>
    `<url><loc>${new URL(ruta, context.site).href}</loc>${dia ? `<lastmod>${dia}</lastmod>` : ''}</url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entradas.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
