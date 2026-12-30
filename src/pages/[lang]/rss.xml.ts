import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { deNota, ediciones, idiomas, NOMBRE, portada, vivo, type Idioma } from '../../lib/data';
import { textos } from '../../lib/textos';

export const getStaticPaths = () => idiomas.map((lang) => ({ params: { lang } }));

/** Las notas de las diez últimas ediciones. */
export function GET(context: APIContext) {
  const lang = context.params.lang as Idioma;
  const absoluta = (ruta: string) => new URL(ruta, context.site).href;
  const rotulo = (texto: string) => vivo ? texto : `${textos[lang].prueba} · ${texto}`;
  return rss({
    title: rotulo(NOMBRE),
    description: textos[lang].descripcion,
    site: absoluta(portada[lang]),
    customData: `<language>${lang}</language>`,
    items: ediciones.slice(0, 10).flatMap((e) =>
      e.notas.map((n) => ({
        title: rotulo(n[lang].titulo),
        link: absoluta(deNota(n)[lang]),
        // la edición sale a las 12:00 UTC
        pubDate: new Date(`${e.edicion}T12:00:00Z`),
        description: n[lang].bajada,
        categories: [textos[lang].secciones[n.seccion]],
      })),
    ),
  });
}
